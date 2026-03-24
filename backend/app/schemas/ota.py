from pydantic import BaseModel
from typing import Optional


class OTACheckResponse(BaseModel):
    has_update: bool
    current_version: str
    latest_version: Optional[str] = None
    download_url: Optional[str] = None


class OTADownloadResponse(BaseModel):
    filename: str
    version: str
    message: str


class SystemUpgradeResponse(BaseModel):
    status: str  # started / running / success / failed
    message: str
