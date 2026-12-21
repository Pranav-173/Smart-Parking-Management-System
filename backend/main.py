"""FastAPI entrypoint for SmartPark AI backend (YOLOv11 + Dijkstra Navigation)."""

from __future__ import annotations

from typing import Any, Dict, List

from fastapi import FastAPI, File, HTTPException, Query, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from backend.parking_engine import ParkingSystemService


class ConflictRequest(BaseModel):
    targetSlotId: str


class ConnectionManager:
    """Manages active WebSocket subscribers per parking lot."""

    def __init__(self) -> None:
        self.rooms: Dict[str, List[WebSocket]] = {}

    async def connect(self, lot_id: str, ws: WebSocket) -> None:
        await ws.accept()
        self.rooms.setdefault(lot_id, []).append(ws)

    def disconnect(self, lot_id: str, ws: WebSocket) -> None:
        conns = self.rooms.get(lot_id, [])
        if ws in conns:
            conns.remove(ws)

    async def broadcast(self, lot_id: str, payload: Dict[str, Any]) -> None:
        stale: List[WebSocket] = []
        for ws in self.rooms.get(lot_id, []):
            try:
                await ws.send_json(payload)
            except Exception:
                stale.append(ws)
        for ws in stale:
            self.disconnect(lot_id, ws)


app = FastAPI(
    title="SmartPark AI API",
    description="FastAPI backend for YOLOv11 parking slot detection and shortest-path navigation.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

service = ParkingSystemService()
ws_manager = ConnectionManager()


@app.get("/api/health")
def health() -> Dict[str, Any]:
    return {
        "status": "ok",
        "yoloLoaded": service.detector.model is not None,
        "weights": service.detector.weights_label,
        "loadError": service.detector.load_error,
    }


@app.get("/api/lots")
def list_lots() -> Dict[str, Any]:
    return {
        "lots": [
            {"id": lot_id, "name": service.get_lot_snapshot(lot_id)["lotName"]}
            for lot_id in service.lots
        ]
    }


@app.get("/api/lots/{lot_id}")
def get_lot(lot_id: str) -> Dict[str, Any]:
    try:
        return service.get_lot_snapshot(lot_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.post("/api/lots/{lot_id}/reset")
async def reset_lot(lot_id: str) -> Dict[str, Any]:
    try:
        snapshot = service.reset_lot(lot_id)
        await ws_manager.broadcast(lot_id, {"type": "snapshot", "snapshot": snapshot})
        return snapshot
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.post("/api/lots/{lot_id}/slots/{slot_id}/toggle")
async def toggle_slot(lot_id: str, slot_id: str) -> Dict[str, Any]:
    try:
        snapshot = service.toggle_slot(lot_id, slot_id)
        await ws_manager.broadcast(lot_id, {"type": "snapshot", "snapshot": snapshot})
        return snapshot
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.post("/api/lots/{lot_id}/detect-frame")
async def detect_lot_frame(
    lot_id: str,
    file: UploadFile = File(...),
    enhance: bool = Query(True),
) -> Dict[str, Any]:
    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Empty image upload.")
    try:
        result = service.detect_lot_from_image(lot_id, raw_bytes, enhance=enhance)
        await ws_manager.broadcast(lot_id, {"type": "snapshot", "snapshot": result["snapshot"]})
        return result
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid image: {exc}") from exc


@app.post("/api/lots/{lot_id}/navigation/nearest")
async def navigate_nearest(lot_id: str) -> Dict[str, Any]:
    try:
        res = service.find_nearest_route(lot_id)
        await ws_manager.broadcast(lot_id, {"type": "snapshot", "snapshot": res["snapshot"]})
        return res
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc


@app.post("/api/lots/{lot_id}/navigation/route/{slot_id}")
async def navigate_to_slot(lot_id: str, slot_id: str) -> Dict[str, Any]:
    try:
        res = service.route_to_slot(lot_id, slot_id)
        await ws_manager.broadcast(lot_id, {"type": "snapshot", "snapshot": res["snapshot"]})
        return res
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc


@app.post("/api/lots/{lot_id}/navigation/conflict")
async def navigate_conflict(lot_id: str, body: ConflictRequest) -> Dict[str, Any]:
    try:
        res = service.handle_conflict_reroute(lot_id, body.targetSlotId)
        await ws_manager.broadcast(lot_id, {"type": "snapshot", "snapshot": res["snapshot"]})
        return res
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.post("/api/classify")
async def classify_image(
    file: UploadFile = File(...),
    enhance: bool = Query(True),
) -> Dict[str, Any]:
    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Empty image upload.")
    try:
        return service.classify_uploaded_image(raw_bytes, enhance=enhance)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid image: {exc}") from exc


@app.get("/api/conditions/{condition}")
def get_condition_metrics(condition: str, enhance: bool = Query(True)) -> Dict[str, Any]:
    try:
        return service.evaluate_condition(condition, enhance=enhance)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.get("/api/analytics")
def get_analytics() -> Dict[str, Any]:
    return service.get_analytics()


@app.websocket("/ws/lots/{lot_id}")
async def lot_websocket(ws: WebSocket, lot_id: str) -> None:
    if lot_id not in service.lots:
        await ws.close(code=1008)
        return
    await ws_manager.connect(lot_id, ws)
    try:
        await ws.send_json({"type": "snapshot", "snapshot": service.get_lot_snapshot(lot_id)})
        while True:
            await ws.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(lot_id, ws)
