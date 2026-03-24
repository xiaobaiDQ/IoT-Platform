from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship

from app.core.database import Base


class DeviceField(Base):
    __tablename__ = "device_fields"

    id = Column(Integer, primary_key=True, index=True)
    device_id = Column(Integer, ForeignKey("devices.id", ondelete="CASCADE"), nullable=False, index=True)
    field_name = Column(String(100), nullable=False)
    field_key = Column(String(100), nullable=False)
    unit = Column(String(50), nullable=False, default="")

    device = relationship("Device", back_populates="fields")
