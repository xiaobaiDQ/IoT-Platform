from fastapi import APIRouter, Depends
from app.api.deps import get_current_user
from app.models.user import User
from app.schemas.ota import OTACheckResponse, OTADownloadResponse
from app.core.config import settings

router = APIRouter(prefix="/api/ota", tags=["ota"])


@router.get("/check", response_model=OTACheckResponse)
async def check_update(current_user: User = Depends(get_current_user)):
    # Simulated OTA check
    return OTACheckResponse(
        has_update=True,
        current_version=settings.APP_VERSION,
        latest_version="1.1.0",
        download_url="/api/ota/download",
    )


@router.get("/download", response_model=OTADownloadResponse)
async def download_firmware(current_user: User = Depends(get_current_user)):
    # Simulated firmware download
    return OTADownloadResponse(
        filename="firmware_v1.1.0.bin",
        version="1.1.0",
        message="Firmware download simulated. In production, this would return an actual binary file.",
    )
