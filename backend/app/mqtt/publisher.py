import logging
from app.mqtt.client import mqtt_client

logger = logging.getLogger(__name__)


class MQTTPublisher:
    async def publish(self, topic: str, payload: str, qos: int = 1):
        client = mqtt_client.client
        if client is None:
            logger.warning("MQTT client not connected, cannot publish")
            return
        try:
            await client.publish(topic, payload.encode(), qos=qos)
            logger.info(f"Published to {topic}: {payload[:100]}")
        except Exception as e:
            logger.error(f"Failed to publish to {topic}: {e}")
            raise


mqtt_publisher = MQTTPublisher()
