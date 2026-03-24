from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase

from app.core.config import settings

engine = create_async_engine(settings.DATABASE_URL, echo=settings.DEBUG)

async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


async def get_db() -> AsyncSession:
    async with async_session() as session:
        try:
            yield session
        finally:
            await session.close()


async def init_db():
    async with engine.begin() as conn:
        from app.models.user import User
        from app.models.device import Device
        from app.models.mqtt_topic import MQTTTopic
        from app.models.device_config import DeviceConfig
        from app.models.device_data import DeviceData
        from app.models.device_field import DeviceField
        await conn.run_sync(Base.metadata.create_all)
