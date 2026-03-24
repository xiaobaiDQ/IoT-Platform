from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from typing import List, Optional
from datetime import datetime

from app.core.database import get_db
from app.models.user import User
from app.models.device import Device
from app.models.device_data import DeviceData
from app.models.device_field import DeviceField
from app.schemas.mqtt import DeviceDataOut, DeviceFieldOut
from app.api.deps import get_current_user

router = APIRouter(prefix="/api/data", tags=["data"])


async def _check_device_access(device_id: int, user: User, db: AsyncSession):
    result = await db.execute(select(Device).where(Device.id == device_id))
    device = result.scalar_one_or_none()
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")
    if user.role != "admin" and device.user_id != user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    return device


@router.get("/{device_id}", response_model=List[DeviceDataOut])
async def get_device_data(
    device_id: int,
    start: Optional[str] = Query(None, description="Start time ISO format"),
    end: Optional[str] = Query(None, description="End time ISO format"),
    limit: int = Query(100, ge=1, le=1000),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    await _check_device_access(device_id, current_user, db)

    query = select(DeviceData).where(DeviceData.device_id == device_id)

    if start:
        try:
            start_dt = datetime.fromisoformat(start)
            query = query.where(DeviceData.timestamp >= start_dt)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid start time format")

    if end:
        try:
            end_dt = datetime.fromisoformat(end)
            query = query.where(DeviceData.timestamp <= end_dt)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid end time format")

    query = query.order_by(desc(DeviceData.timestamp)).limit(limit)
    result = await db.execute(query)
    records = result.scalars().all()

    return [
        DeviceDataOut(
            id=r.id,
            device_id=r.device_id,
            data=r.data or {},
            timestamp=r.timestamp.isoformat(),
        )
        for r in records
    ]


@router.get("/{device_id}/latest")
async def get_latest_data(
    device_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    await _check_device_access(device_id, current_user, db)

    result = await db.execute(
        select(DeviceData)
        .where(DeviceData.device_id == device_id)
        .order_by(desc(DeviceData.timestamp))
        .limit(1)
    )
    record = result.scalar_one_or_none()
    if not record:
        return {"data": {}, "timestamp": None, "online": False}

    # Consider device online if last data within 60 seconds
    is_online = (datetime.utcnow() - record.timestamp).total_seconds() < 60
    return {
        "data": record.data or {},
        "timestamp": record.timestamp.isoformat(),
        "online": is_online,
    }
