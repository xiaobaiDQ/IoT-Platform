from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.core.database import get_db
from app.models.user import User
from app.models.device import Device
from app.models.mqtt_topic import MQTTTopic
from app.models.device_config import DeviceConfig
from app.schemas.mqtt import (
    MQTTTopicCreate, MQTTTopicOut,
    DeviceConfigCreate, DeviceConfigOut,
    MQTTPublishRequest,
)
from app.api.deps import get_current_user

router = APIRouter(prefix="/api/mqtt", tags=["mqtt"])


async def _check_device_access(device_id: int, user: User, db: AsyncSession) -> Device:
    result = await db.execute(select(Device).where(Device.id == device_id))
    device = result.scalar_one_or_none()
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")
    if user.role != "admin" and device.user_id != user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    return device


# ──── Topic Management ────

@router.get("/topics/{device_id}", response_model=List[MQTTTopicOut])
async def list_topics(
    device_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    await _check_device_access(device_id, current_user, db)
    result = await db.execute(select(MQTTTopic).where(MQTTTopic.device_id == device_id))
    return result.scalars().all()


@router.post("/topics", response_model=MQTTTopicOut, status_code=status.HTTP_201_CREATED)
async def add_topic(
    data: MQTTTopicCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    await _check_device_access(data.device_id, current_user, db)
    topic = MQTTTopic(device_id=data.device_id, topic=data.topic, type=data.type)
    db.add(topic)
    await db.commit()
    await db.refresh(topic)

    # Dynamically subscribe if type is subscribe
    if data.type == "subscribe":
        from app.mqtt.subscriber import mqtt_subscriber
        await mqtt_subscriber.subscribe(data.topic)

    return topic


@router.delete("/topics/{topic_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_topic(
    topic_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(MQTTTopic).where(MQTTTopic.id == topic_id))
    topic = result.scalar_one_or_none()
    if not topic:
        raise HTTPException(status_code=404, detail="Topic not found")
    await _check_device_access(topic.device_id, current_user, db)

    if topic.type == "subscribe":
        from app.mqtt.subscriber import mqtt_subscriber
        await mqtt_subscriber.unsubscribe(topic.topic)

    await db.delete(topic)
    await db.commit()


# ──── Device Config (Key-Value) ────

@router.get("/config/{device_id}", response_model=List[DeviceConfigOut])
async def list_config(
    device_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    await _check_device_access(device_id, current_user, db)
    result = await db.execute(select(DeviceConfig).where(DeviceConfig.device_id == device_id))
    return result.scalars().all()


@router.post("/config", response_model=DeviceConfigOut, status_code=status.HTTP_201_CREATED)
async def add_config(
    data: DeviceConfigCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    await _check_device_access(data.device_id, current_user, db)
    config = DeviceConfig(device_id=data.device_id, key=data.key, value=data.value)
    db.add(config)
    await db.commit()
    await db.refresh(config)
    return config


@router.delete("/config/{config_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_config(
    config_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(DeviceConfig).where(DeviceConfig.id == config_id))
    config = result.scalar_one_or_none()
    if not config:
        raise HTTPException(status_code=404, detail="Config not found")
    await _check_device_access(config.device_id, current_user, db)
    await db.delete(config)
    await db.commit()


# ──── MQTT Publish ────

@router.post("/publish")
async def publish_message(
    data: MQTTPublishRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    await _check_device_access(data.device_id, current_user, db)
    from app.mqtt.publisher import mqtt_publisher
    import json
    await mqtt_publisher.publish(data.topic, json.dumps(data.payload))
    return {"status": "ok", "message": "Message published"}
