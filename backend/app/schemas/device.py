from pydantic import BaseModel
from typing import Optional


class DeviceCreate(BaseModel):
    device_name: str
    user_id: Optional[int] = None  # admin can assign to specific user


class DeviceUpdate(BaseModel):
    device_name: Optional[str] = None
    user_id: Optional[int] = None  # admin can reassign device owner


class DeviceOut(BaseModel):
    id: int
    user_id: int
    device_name: str

    class Config:
        from_attributes = True
