import asyncio
import logging
from typing import Optional
from aiomqtt import Client, MqttError
from app.core.config import settings

logger = logging.getLogger(__name__)


class MQTTClient:
    def __init__(self):
        self._client: Optional[Client] = None
        self._connected = False
        self._lock = asyncio.Lock()

    @property
    def connected(self) -> bool:
        return self._connected

    @property
    def client(self) -> Optional[Client]:
        return self._client

    async def connect(self) -> Client:
        async with self._lock:
            if self._client is not None:
                return self._client
            self._client = Client(
                hostname=settings.MQTT_BROKER_HOST,
                port=settings.MQTT_BROKER_PORT,
                username=settings.MQTT_USERNAME,
                password=settings.MQTT_PASSWORD,
                identifier=settings.MQTT_CLIENT_ID,
            )
            self._connected = True
            logger.info(
                f"MQTT client configured: {settings.MQTT_BROKER_HOST}:{settings.MQTT_BROKER_PORT}"
            )
            return self._client

    async def disconnect(self):
        async with self._lock:
            self._client = None
            self._connected = False
            logger.info("MQTT client disconnected")


mqtt_client = MQTTClient()
