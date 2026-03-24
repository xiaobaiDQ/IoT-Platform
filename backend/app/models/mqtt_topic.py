from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship

from app.core.database import Base


class MQTTTopic(Base):
    __tablename__ = "mqtt_topics"

    id = Column(Integer, primary_key=True, index=True)
    device_id = Column(Integer, ForeignKey("devices.id", ondelete="CASCADE"), nullable=False, index=True)
    topic = Column(String(255), nullable=False)
    type = Column(String(20), nullable=False)  # subscribe / publish

    device = relationship("Device", back_populates="mqtt_topics")
