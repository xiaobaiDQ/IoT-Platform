from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship

from app.core.database import Base


class Device(Base):
    __tablename__ = "devices"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    device_name = Column(String(100), nullable=False)

    owner = relationship("User", back_populates="devices")
    mqtt_topics = relationship("MQTTTopic", back_populates="device", cascade="all, delete-orphan")
    configs = relationship("DeviceConfig", back_populates="device", cascade="all, delete-orphan")
    data_records = relationship("DeviceData", back_populates="device", cascade="all, delete-orphan")
    fields = relationship("DeviceField", back_populates="device", cascade="all, delete-orphan")
