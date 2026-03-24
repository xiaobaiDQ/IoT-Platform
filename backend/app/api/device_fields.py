from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.core.database import get_db
from app.models.user import User
from app.models.device import Device
from app.models.device_field import DeviceField
from app.schemas.mqtt import DeviceFieldCreate, DeviceFieldOut
from app.api.deps import get_current_user

router = APIRouter(prefix="/api/device-fields", tags=["device-fields"])


async def _check_device_access(device_id: int, user: User, db: AsyncSession) -> Device:
    result = await db.execute(select(Device).where(Device.id == device_id))
    device = result.scalar_one_or_none()
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")
    if user.role != "admin" and device.user_id != user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    return device


@router.get("/{device_id}", response_model=List[DeviceFieldOut])
async def list_fields(
    device_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    await _check_device_access(device_id, current_user, db)
    result = await db.execute(
        select(DeviceField).where(DeviceField.device_id == device_id)
    )
    return result.scalars().all()


@router.post("/", response_model=DeviceFieldOut, status_code=status.HTTP_201_CREATED)
async def add_field(
    data: DeviceFieldCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    await _check_device_access(data.device_id, current_user, db)
    field = DeviceField(
        device_id=data.device_id,
        field_name=data.field_name,
        field_key=data.field_key,
        unit=data.unit,
    )
    db.add(field)
    await db.commit()
    await db.refresh(field)
    return field


@router.delete("/{field_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_field(
    field_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(DeviceField).where(DeviceField.id == field_id))
    field = result.scalar_one_or_none()
    if not field:
        raise HTTPException(status_code=404, detail="Field not found")
    await _check_device_access(field.device_id, current_user, db)
    await db.delete(field)
    await db.commit()
