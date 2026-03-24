import logging
from typing import Set
from app.mqtt.client import mqtt_client

logger = logging.getLogger(__name__)


class MQTTSubscriber:
    def __init__(self):
        self._subscribed_topics: Set[str] = set()

    @property
    def subscribed_topics(self) -> Set[str]:
        return self._subscribed_topics.copy()

    async def subscribe(self, topic: str):
        client = mqtt_client.client
        if client is None:
            logger.warning("MQTT client not connected, queuing subscription")
            self._subscribed_topics.add(topic)
            return
        try:
            await client.subscribe(topic)
            self._subscribed_topics.add(topic)
            logger.info(f"Subscribed to: {topic}")
        except Exception as e:
            logger.error(f"Failed to subscribe to {topic}: {e}")

    async def unsubscribe(self, topic: str):
        client = mqtt_client.client
        if client is None:
            self._subscribed_topics.discard(topic)
            return
        try:
            await client.unsubscribe(topic)
            self._subscribed_topics.discard(topic)
            logger.info(f"Unsubscribed from: {topic}")
        except Exception as e:
            logger.error(f"Failed to unsubscribe from {topic}: {e}")

    async def subscribe_all_from_db(self, db_session):
        """Load all subscribe-type topics from the database and subscribe."""
        from sqlalchemy import select
        from app.models.mqtt_topic import MQTTTopic

        result = await db_session.execute(
            select(MQTTTopic).where(MQTTTopic.type == "subscribe")
        )
        topics = result.scalars().all()
        for t in topics:
            await self.subscribe(t.topic)
        logger.info(f"Loaded {len(topics)} topics from database")


mqtt_subscriber = MQTTSubscriber()
