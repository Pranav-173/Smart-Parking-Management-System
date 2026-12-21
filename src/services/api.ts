import {
  AnalyticsPayload,
  ClassificationResult,
  ConditionMetrics,
  ConditionType,
  LotId,
  LotSnapshot,
  NavigationRoute,
} from '../types/parking';

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const body = await res.json();
      if (body?.detail) detail = body.detail;
    } catch {
      // ignore non-json error body
    }
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export function getHealth() {
  return requestJson<{ status: string; yoloLoaded: boolean; weights: string }>('/api/health');
}

export function getLotSnapshot(lotId: LotId): Promise<LotSnapshot> {
  return requestJson<LotSnapshot>(`/api/lots/${lotId}`);
}

export function resetLot(lotId: LotId): Promise<LotSnapshot> {
  return requestJson<LotSnapshot>(`/api/lots/${lotId}/reset`, { method: 'POST' });
}

export function findNearestRoute(
  lotId: LotId
): Promise<{ route: NavigationRoute; snapshot: LotSnapshot }> {
  return requestJson<{ route: NavigationRoute; snapshot: LotSnapshot }>(
    `/api/lots/${lotId}/navigation/nearest`,
    { method: 'POST' }
  );
}

export function routeToSlot(
  lotId: LotId,
  slotId: string
): Promise<{ route: NavigationRoute; snapshot: LotSnapshot }> {
  return requestJson<{ route: NavigationRoute; snapshot: LotSnapshot }>(
    `/api/lots/${lotId}/navigation/route/${encodeURIComponent(slotId)}`,
    { method: 'POST' }
  );
}

export function triggerConflictReroute(
  lotId: LotId,
  targetSlotId: string
): Promise<{ route: NavigationRoute | null; snapshot: LotSnapshot }> {
  return requestJson<{ route: NavigationRoute | null; snapshot: LotSnapshot }>(
    `/api/lots/${lotId}/navigation/conflict`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetSlotId }),
    }
  );
}

export function detectLotFrame(
  lotId: LotId,
  file: File,
  enhance = true
): Promise<{
  snapshot: LotSnapshot;
  annotatedImage: string;
  latencyMs: number;
  detectionsCount: number;
}> {
  const formData = new FormData();
  formData.append('file', file);
  return requestJson(`/api/lots/${lotId}/detect-frame?enhance=${enhance}`, {
    method: 'POST',
    body: formData,
  });
}

export function classifyImage(file: File, enhance = true): Promise<ClassificationResult> {
  const formData = new FormData();
  formData.append('file', file);
  return requestJson<ClassificationResult>(`/api/classify?enhance=${enhance}`, {
    method: 'POST',
    body: formData,
  });
}

export function getConditionMetrics(
  condition: ConditionType,
  enhance: boolean
): Promise<ConditionMetrics> {
  return requestJson<ConditionMetrics>(`/api/conditions/${condition}?enhance=${enhance}`);
}

export function getAnalytics(): Promise<AnalyticsPayload> {
  return requestJson<AnalyticsPayload>('/api/analytics');
}

export function connectLotSocket(
  lotId: LotId,
  onSnapshot: (snapshot: LotSnapshot) => void,
  onStatusChange?: (connected: boolean) => void
): () => void {
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const ws = new WebSocket(`${proto}//${window.location.host}/ws/lots/${lotId}`);

  ws.onopen = () => onStatusChange?.(true);
  ws.onclose = () => onStatusChange?.(false);
  ws.onerror = () => onStatusChange?.(false);
  ws.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data);
      if (msg?.type === 'snapshot' && msg.snapshot) {
        onSnapshot(msg.snapshot);
      }
    } catch {
      // ignore malformed messages
    }
  };

  return () => {
    if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
      ws.close();
    }
  };
}
