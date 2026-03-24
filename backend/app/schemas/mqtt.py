from pydantic import BaseModel
from typing import Optional, Dict, Any, List


class MQTTTopicCreate(BaseModel):
    device_id: int
    topic: str
    type: str  # subscribe / publish


class MQTTTopicOut(BaseModel):
    id: int
    device_id: int
    topic: str
    type: str

    class Config:
        from_attributes = True


class DeviceConfigCreate(BaseModel):
    device_id: int
    key: str
    value: str


class DeviceConfigOut(BaseModel):
    id: int
    device_id: int
    key: str
    value: str

    class Config:
        from_attributes = True


class MQTTPublishRequest(BaseModel):
    device_id: int
    topic: str
    payload: Dict[str, Any]


class DeviceDataOut(BaseModel):
    id: int
    device_id: int
    data: Dict[str, Any]
    timestamp: str

    class Config:
        from_attributes = True


# ──── Device Fields (configuration-driven) ────

class DeviceFieldCreate(BaseModel):
    device_id: int
    field_name: str
    field_key: str
    unit: str = ""


class DeviceFieldOut(BaseModel):
    id: int
    device_id: int
    field_name: str
    field_key: str
    unit: str

    class Config:
        from_attributes = True
