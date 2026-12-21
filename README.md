# Smart Parking Management System (YOLOv11 + FastAPI)

Real-time parking slot occupancy detection (`empty` vs. `occupied`) powered by **YOLOv11** and **OpenCV CLAHE**, integrated with a **FastAPI** backend and **React + TypeScript** dashboard featuring shortest-path Dijkstra navigation and mid-route conflict re-routing.

## Run Locally

### 1. Start the FastAPI Backend (Port 8000)
```bash
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Start the React Frontend (Port 3000)
```bash
npm install
npm run dev
```

Vite proxies `/api/*` and `/ws/*` to `http://127.0.0.1:8000`.
