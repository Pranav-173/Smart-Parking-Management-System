export type SlotStatus = 'vacant' | 'occupied';
export type SlotZone = 'A' | 'B' | 'C' | 'D';
export type LotId = 'metro' | 'mall' | 'restaurant';

export interface ParkingSlot {
  id: string;
  zone: SlotZone;
  number: number;
  status: SlotStatus;
  x: number;
  y: number;
  width: number;
  height: number;
  vehicleType?: string | null;
  vehicleColor?: string | null;
  confidence: number;
  occupiedSince?: string | null;
  distanceFromEntry: number;
}

export interface NavigationStep {
  id: number;
  instruction: string;
  detail: string;
  distanceMeters: number;
  icon: 'straight' | 'right' | 'left' | 'arrive';
}

export interface NavigationRoute {
  targetSlotId: string;
  totalDistanceMeters: number;
  estimatedDriveSeconds: number;
  estimatedWalkMinutes: number;
  steps: NavigationStep[];
  pathPoints: { x: number; y: number }[];
  isRerouted?: boolean;
  rerouteReason?: string | null;
}

export type ConditionType = 'day' | 'night' | 'rain' | 'shadow' | 'occlusion';

export interface ConditionMetrics {
  condition: ConditionType;
  name: string;
  description: string;
  accuracyWithoutEnhancement: number;
  accuracyWithEnhancement: number;
  avgConfidence: number;
  falsePositiveRate: number;
  inferenceMs: number;
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  type: 'vacated' | 'occupied' | 'rerouted' | 'system' | 'navigation';
  message: string;
  slotId?: string | null;
  zone?: SlotZone | null;
}

export interface LotSnapshot {
  lotId: LotId;
  lotName: string;
  totalSlots: number;
  vacantSlots: number;
  occupiedSlots: number;
  occupancyRate: number;
  nearestVacantSlot: ParkingSlot | null;
  slots: ParkingSlot[];
  activities: ActivityEvent[];
  yoloReady: boolean;
}

export interface DetectionBox {
  label: string;
  confidence: number;
  bbox: [number, number, number, number];
}

export interface ClassificationResult {
  isEmpty: boolean;
  verdict: string;
  description: string;
  confidence: number;
  vehiclesDetected: number;
  vacantBays: number;
  latencyMs: number;
  modelWeights: string;
  enhancementApplied: boolean;
  detections: DetectionBox[];
  annotatedImage: string;
}

export interface ModelClassMetric {
  className: string;
  images: number;
  instances: number;
  precision: number;
  recall: number;
  f1Score: number;
  map50: number;
  map50_95: number;
}

export interface AnalyticsPayload {
  modelTag: string;
  detectionAccuracy: number;
  claheGain: string;
  precision: number;
  recall: number;
  accuracyProgression: { epoch: string; map50: number; map50_95: number }[];
  precisionProgression: { epoch: string; precision: number; recall: number }[];
  evaluationReport: ModelClassMetric[];
  ablationSummary: {
    rawMap50: number;
    claheMap50: number;
    rawMap50_95: number;
    claheMap50_95: number;
    rawRecall: number;
    claheRecall: number;
  };
  softwareSpecs: {
    modelArchitecture: string;
    trainingDataset: string;
    backendStack: string;
  };
  yoloReady: boolean;
}
