# backend/app/api/ws_jobs.py
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import Dict, List
import asyncio

router = APIRouter()

# Store active WebSocket connections
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, job_id: str, websocket: WebSocket):
        await websocket.accept()
        if job_id not in self.active_connections:
            self.active_connections[job_id] = []
        self.active_connections[job_id].append(websocket)
        print(f"[WS] Job {job_id}: client connected")

    def disconnect(self, job_id: str, websocket: WebSocket):
        if job_id in self.active_connections:
            self.active_connections[job_id].remove(websocket)
            if not self.active_connections[job_id]:
                del self.active_connections[job_id]
        print(f"[WS] Job {job_id}: client disconnected")

    async def send_message(self, job_id: str, message: dict):
        """Send a message to all connected clients for a job"""
        if job_id in self.active_connections:
            for connection in self.active_connections[job_id]:
                await connection.send_json(message)

    async def broadcast_progress(self, job_id: str, progress: int, status: str = "running"):
        """Helper to broadcast progress updates (0-100%)"""
        await self.send_message(job_id, {
            "job_id": job_id,
            "status": status,
            "progress": progress
        })

manager = ConnectionManager()

@router.websocket("/ws/jobs/{job_id}")
async def job_progress_websocket(websocket: WebSocket, job_id: str):
    """
    WebSocket endpoint for job progress updates.
    - Clients connect to `/ws/jobs/{job_id}`
    - Backend pushes progress JSON updates
    """
    await manager.connect(job_id, websocket)
    try:
        while True:
            # keep listening (can be extended to receive messages from client too)
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(job_id, websocket)


# Example: Background job simulator
async def run_fake_job(job_id: str, duration: int = 10):
    """
    Simulate a long-running job by sending progress updates.
    Replace this with actual analysis (peak detection, alignment, etc.)
    """
    for i in range(0, 101, 10):
        await manager.broadcast_progress(job_id, i)
        await asyncio.sleep(duration / 10)
    await manager.broadcast_progress(job_id, 100, status="completed")
    print(f"[JOB] {job_id} completed")
