import json
import re
import logging
from datetime import datetime

from app.core.database import async_session
from app.models.device_data import DeviceData
from app.utils.websocket_manager import ws_manager

logger = logging.getLogger(__name__)

# Pattern: device/{device_id}/{data_type}
TOPIC_PATTERN = re.compile(r"^device/(\d+)/(.+)$")


async def handle_mqtt_message(topic: str, payload: bytes):
    """Process incoming MQTT messages: store JSON data and push via WebSocket."""
    topic_str = str(topic)
    try:
        data = json.loads(payload.decode())
    except (json.JSONDecodeError, UnicodeDecodeError) as e:
        logger.warning(f"Invalid payload on {topic_str}: {e}")
        return

    match = TOPIC_PATTERN.match(topic_str)
    if match:
        device_id = int(match.group(1))
        data_type = match.group(2)

        # Only store sensor data, skip config topics
        if data_type == "config":
            logger.debug(f"Config topic, skipping storage: {topic_str}")
            return

        # Extract sensor values from payload (any key-value pairs)
        if not isinstance(data, dict):
            logger.warning(f"Payload is not a JSON object: {data}")
            return

        # Remove metadata keys, keep only sensor values
        sensor_data = {
            k: v for k, v in data.items()
            if k not in ("timestamp", "device_id") and isinstance(v, (int, float))
        }
        if not sensor_data:
            logger.warning(f"No numeric sensor data in payload: {data}")
            return

        timestamp = datetime.utcnow()

        # Store to database as JSON
        try:
            async with async_session() as session:
                record = DeviceData(
                    device_id=device_id,
                    data=sensor_data,
                    timestamp=timestamp,
                )
                session.add(record)
                await session.commit()
        except Exception as e:
            logger.error(f"Failed to store data for device {device_id}: {e}")

        # Push to WebSocket clients
        ws_data = {
            "type": "sensor_data",
            "device_id": device_id,
            "data": sensor_data,
            "timestamp": timestamp.isoformat(),
            "online": True,
        }
        await ws_manager.broadcast_to_device(device_id, ws_data)
        logger.debug(f"Device {device_id}: data={sensor_data}")
    else:
        logger.debug(f"Unhandled topic: {topic_str}")
