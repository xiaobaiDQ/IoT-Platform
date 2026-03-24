import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from aiomqtt import MqttError

from app.core.config import settings
from app.core.database import init_db, async_session
from app.core.security import hash_password
from app.models.user import User
from app.mqtt.client import mqtt_client
from app.mqtt.subscriber import mqtt_subscriber
from app.mqtt.handler import handle_mqtt_message

from app.api.auth import router as auth_router
from app.api.users import router as users_router
from app.api.devices import router as devices_router
from app.api.mqtt_config import router as mqtt_config_router
from app.api.device_data import router as data_router
from app.api.ota import router as ota_router
from app.api.system import router as system_router
from app.api.device_fields import router as fields_router
from app.api.websocket import router as ws_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


async def create_default_admin():
    """Create default admin user if not exists."""
    from sqlalchemy import select
    async with async_session() as session:
        result = await session.execute(
            select(User).where(User.username == settings.DEFAULT_ADMIN_USERNAME)
        )
        if result.scalar_one_or_none() is None:
            admin = User(
                username=settings.DEFAULT_ADMIN_USERNAME,
                password=hash_password(settings.DEFAULT_ADMIN_PASSWORD),
                role="admin",
            )
            session.add(admin)
            await session.commit()
            logger.info(f"Default admin user created: {settings.DEFAULT_ADMIN_USERNAME}")


async def mqtt_loop():
    """Main MQTT loop: connect, subscribe from DB, and listen for messages."""
    while True:
        try:
            client = await mqtt_client.connect()
            async with client as c:
                # Store the actual connected client reference for publishing
                mqtt_client._client = c

                # Subscribe to all topics from database
                async with async_session() as session:
                    await mqtt_subscriber.subscribe_all_from_db(session)

                # Listen for messages
                async for message in c.messages:
                    await handle_mqtt_message(str(message.topic), message.payload)

        except MqttError as e:
            logger.error(f"MQTT connection error: {e}. Reconnecting in 5s...")
            mqtt_client._client = None
            await asyncio.sleep(5)
        except Exception as e:
            logger.error(f"MQTT unexpected error: {e}. Reconnecting in 5s...")
            mqtt_client._client = None
            await asyncio.sleep(5)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting IoT Platform...")
    await init_db()
    await create_default_admin()

    # Start MQTT loop in background
    mqtt_task = asyncio.create_task(mqtt_loop())
    logger.info("MQTT background loop started")

    yield

    # Shutdown
    mqtt_task.cancel()
    try:
        await mqtt_task
    except asyncio.CancelledError:
        pass
    await mqtt_client.disconnect()
    logger.info("IoT Platform shutdown complete")


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth_router)
app.include_router(users_router)
app.include_router(devices_router)
app.include_router(mqtt_config_router)
app.include_router(data_router)
app.include_router(ota_router)
app.include_router(system_router)
app.include_router(fields_router)
app.include_router(ws_router)


@app.get("/api/health")
async def health_check():
    return {
        "status": "ok",
        "version": settings.APP_VERSION,
        "mqtt_connected": mqtt_client.connected,
    }
