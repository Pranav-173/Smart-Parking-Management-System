"""Pytest suite for SmartPark AI FastAPI backend."""

import asyncio
import io
import httpx
from PIL import Image

from backend.main import app, service


def _request(method: str, url: str, **kwargs) -> httpx.Response:
    async def _call() -> httpx.Response:
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
            return await client.request(method, url, **kwargs)

    return asyncio.run(_call())


def _make_png_bytes(width: int = 320, height: int = 180) -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", (width, height), color=(60, 65, 70)).save(buf, format="PNG")
    return buf.getvalue()


def test_health_and_lots():
    res = _request("GET", "/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"

    lots_res = _request("GET", "/api/lots")
    assert lots_res.status_code == 200
    ids = [item["id"] for item in lots_res.json()["lots"]]
    assert ids == ["metro", "mall", "restaurant"]


def test_location_differences_and_reset():
    metro = _request("GET", "/api/lots/metro").json()
    mall = _request("GET", "/api/lots/mall").json()
    rest = _request("GET", "/api/lots/restaurant").json()

    assert metro["totalSlots"] == 60
    assert metro["vacantSlots"] != mall["vacantSlots"]
    assert rest["vacantSlots"] > mall["vacantSlots"]


def test_navigation_distance_consistency_and_conflict():
    _request("POST", "/api/lots/metro/reset")
    nav_res = _request("POST", "/api/lots/metro/navigation/nearest")
    assert nav_res.status_code == 200
    data = nav_res.json()
    route = data["route"]
    assert route["targetSlotId"] == "D-01"

    step_sum = sum(step["distanceMeters"] for step in route["steps"])
    assert route["totalDistanceMeters"] == step_sum

    slot = next(s for s in data["snapshot"]["slots"] if s["id"] == "D-01")
    assert slot["distanceFromEntry"] == route["totalDistanceMeters"]

    conflict_res = _request(
        "POST",
        "/api/lots/metro/navigation/conflict",
        json={"targetSlotId": "D-01"},
    )
    assert conflict_res.status_code == 200
    cdata = conflict_res.json()
    assert cdata["route"]["isRerouted"] is True
    assert cdata["route"]["targetSlotId"] == "D-03"
    assert cdata["route"]["totalDistanceMeters"] == sum(
        s["distanceMeters"] for s in cdata["route"]["steps"]
    )
    _request("POST", "/api/lots/metro/reset")


def test_conditions_and_analytics():
    cond_enh = _request("GET", "/api/conditions/night?enhance=true").json()
    cond_raw = _request("GET", "/api/conditions/night?enhance=false").json()
    assert cond_enh["currentAccuracy"] > cond_raw["currentAccuracy"]

    analytics = _request("GET", "/api/analytics").json()
    assert len(analytics["accuracyProgression"]) == 25
    assert analytics["accuracyProgression"][-1]["epoch"] == "Ep 25"
    assert analytics["detectionAccuracy"] == 98.7
    assert "Raspberry Pi" not in str(analytics)


def test_classify_endpoint_with_detector_mock(monkeypatch):
    def fake_predict(img_rgb, enhance=True, conf_thresh=0.25):
        return {
            "detections": [
                {"label": "Sedan", "confidence": 0.94, "bbox": [20.0, 30.0, 120.0, 140.0]},
                {"label": "SUV", "confidence": 0.91, "bbox": [150.0, 35.0, 260.0, 150.0]},
            ],
            "latencyMs": 28.4,
            "imageShape": [180, 320],
            "annotatedImage": "data:image/jpeg;base64,test",
            "modelWeights": "yolo11n.pt",
            "isSlotModel": False,
        }

    monkeypatch.setattr(service.detector, "predict", fake_predict)
    res = _request(
        "POST",
        "/api/classify?enhance=true",
        files={"file": ("lot.png", _make_png_bytes(), "image/png")},
    )
    assert res.status_code == 200
    payload = res.json()
    assert payload["isEmpty"] is False
    assert payload["verdict"] == "NOT EMPTY (OCCUPIED)"
    assert payload["vehiclesDetected"] == 2
    assert payload["vacantBays"] == 6
    assert payload["annotatedImage"].startswith("data:image/jpeg;base64,")
