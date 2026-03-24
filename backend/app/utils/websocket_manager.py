import asyncio
import json
from typing import Dict, Set
from fastapi import WebSocket


class WebSocketManager:
    def __init__(self):
        # device_id -> set of websocket connections
        self._connections: Dict[int, Set[WebSocket]] = {}
        self._lock = asyncio.Lock()

    async def connect(self, device_id: int, websocket: WebSocket):
        await websocket.accept()
        async with self._lock:
            if device_id not in self._connections:
                self._connections[device_id] = set()
            self._connections[device_id].add(websocket)

    async def disconnect(self, device_id: int, websocket: WebSocket):
        async with self._lock:
            if device_id in self._connections:
                self._connections[device_id].discard(websocket)
                if not self._connections[device_id]:
                    del self._connections[device_id]

    async def broadcast_to_device(self, device_id: int, data: dict):
        async with self._lock:
            connections = self._connections.get(device_id, set()).copy()
        dead = []
        for ws in connections:
            try:
                await ws.send_text(json.dumps(data))
            except Exception:
                dead.append(ws)
        for ws in dead:
            await self.disconnect(device_id, ws)

    async def broadcast_all(self, data: dict):
        async with self._lock:
            all_device_ids = list(self._connections.keys())
        for device_id in all_device_ids:
            await self.broadcast_to_device(device_id, data)


ws_manager = WebSocketManager()
