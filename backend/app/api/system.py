import asyncio
import subprocess
from fastapi import APIRouter, Depends
from app.api.deps import require_admin
from app.models.user import User
from app.schemas.ota import SystemUpgradeResponse

router = APIRouter(prefix="/api/system", tags=["system"])

# Global upgrade state
_upgrade_status = {"status": "idle", "message": "No upgrade in progress"}


async def _run_upgrade():
    global _upgrade_status
    _upgrade_status = {"status": "running", "message": "Pulling latest images..."}
    try:
        process = await asyncio.create_subprocess_exec(
            "docker-compose", "pull",
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
            cwd="/app",
        )
        stdout, stderr = await process.communicate()

        if process.returncode != 0:
            _upgrade_status = {
                "status": "failed",
                "message": f"Pull failed: {stderr.decode()}",
            }
            return

        _upgrade_status["message"] = "Restarting services..."

        # Use subprocess.Popen for the restart to avoid killing ourselves
        subprocess.Popen(
            ["sh", "-c", "sleep 2 && docker-compose up -d --force-recreate"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            cwd="/app",
            start_new_session=True,
        )

        _upgrade_status = {
            "status": "success",
            "message": "Upgrade initiated. Services will restart shortly.",
        }

    except Exception as e:
        _upgrade_status = {"status": "failed", "message": str(e)}


@router.post("/upgrade", response_model=SystemUpgradeResponse)
async def trigger_upgrade(admin: User = Depends(require_admin)):
    global _upgrade_status
    if _upgrade_status["status"] == "running":
        return SystemUpgradeResponse(**_upgrade_status)

    asyncio.create_task(_run_upgrade())
    _upgrade_status = {"status": "started", "message": "Upgrade process started"}
    return SystemUpgradeResponse(**_upgrade_status)


@router.get("/upgrade/status", response_model=SystemUpgradeResponse)
async def upgrade_status(admin: User = Depends(require_admin)):
    return SystemUpgradeResponse(**_upgrade_status)
