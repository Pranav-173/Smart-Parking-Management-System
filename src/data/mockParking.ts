import { AnalyticsPayload, ConditionMetrics, ParkingSlot, SlotZone } from '../types/parking';

const ZONE_BASE_DISTANCE: Record<SlotZone, number> = {
  D: 10,
  C: 24,
  B: 38,
  A: 44,
};

const ZONE_Y: Record<SlotZone, number> = {
  A: 65,
  B: 195,
  C: 335,
  D: 475,
};

const OCCUPIED_BY_ZONE: Record<SlotZone, number[]> = {
  A: [1, 2, 4, 5, 7, 8, 10, 11, 13, 14, 15],
  B: [2, 3, 6, 7, 9, 12, 13, 14],
  C: [1, 3, 4, 5, 8, 10, 11, 14, 15],
  D: [2, 4, 6, 7, 9, 10, 12, 13],
};

const COLORS = ['#E2E8F0', '#3B82F6', '#EF4444', '#10B981', '#64748B', '#F59E0B', '#1E293B'];
const TYPES = ['Sedan', 'SUV', 'Hatchback', 'Electric', 'Pickup'];

export const initialSlots: ParkingSlot[] = (['A', 'B', 'C', 'D'] as SlotZone[]).flatMap((zone) =>
  Array.from({ length: 15 }, (_, i) => {
    const num = i + 1;
    const isOccupied = OCCUPIED_BY_ZONE[zone].includes(num);
    const distance = ZONE_BASE_DISTANCE[zone] + 9 + (num - 1) * 6 + 8;
    return {
      id: `${zone}-${num < 10 ? `0${num}` : num}`,
      zone,
      number: num,
      status: isOccupied ? ('occupied' as const) : ('vacant' as const),
      x: 120 + i * 48,
      y: ZONE_Y[zone],
      width: 42,
      height: 58,
      vehicleType: isOccupied ? TYPES[num % TYPES.length] : undefined,
      vehicleColor: isOccupied ? COLORS[num % COLORS.length] : undefined,
      confidence: Number((0.92 + (num % 6) * 0.01).toFixed(2)),
      occupiedSince: isOccupied ? `${num * 4 + 5}m ago` : undefined,
      distanceFromEntry: distance,
    };
  })
);

export const conditionPresets: Record<string, ConditionMetrics> = {
  day: {
    condition: 'day',
    name: 'Daylight (Clear)',
    description: 'Optimum ambient sunlight, clean asphalt contrast, minimal glare.',
    accuracyWithoutEnhancement: 97.4,
    accuracyWithEnhancement: 98.9,
    avgConfidence: 94.2,
    falsePositiveRate: 0.8,
    inferenceMs: 34.2,
  },
  night: {
    condition: 'night',
    name: 'Night (Low Light)',
    description: 'Dim illumination from floodlights, headlight glare, and low-light noise.',
    accuracyWithoutEnhancement: 78.6,
    accuracyWithEnhancement: 96.1,
    avgConfidence: 89.4,
    falsePositiveRate: 3.4,
    inferenceMs: 37.5,
  },
  rain: {
    condition: 'rain',
    name: 'Rain & Wet Pavement',
    description: 'Rain blur, wet asphalt specular reflections, and reduced slot contrast.',
    accuracyWithoutEnhancement: 74.2,
    accuracyWithEnhancement: 95.3,
    avgConfidence: 88.1,
    falsePositiveRate: 4.1,
    inferenceMs: 38.8,
  },
  shadow: {
    condition: 'shadow',
    name: 'High Dynamic Range Shadows',
    description: 'Harsh cast shadows creating localized underexposure across parking bays.',
    accuracyWithoutEnhancement: 81.5,
    accuracyWithEnhancement: 96.8,
    avgConfidence: 91.0,
    falsePositiveRate: 2.2,
    inferenceMs: 35.9,
  },
  occlusion: {
    condition: 'occlusion',
    name: 'Partial Bay Occlusion',
    description: 'Adjacent tall vehicles or pillars partially obstructing slot boundaries.',
    accuracyWithoutEnhancement: 72.8,
    accuracyWithEnhancement: 94.6,
    avgConfidence: 87.5,
    falsePositiveRate: 4.8,
    inferenceMs: 39.1,
  },
};

export const fallbackAnalytics: AnalyticsPayload = {
  modelTag: 'YOLOv11n · PKLot (25 Epochs)',
  detectionAccuracy: 98.7,
  claheGain: '+0.16% CLAHE (98.9%)',
  precision: 97.3,
  recall: 98.0,
  accuracyProgression: [
    { epoch: 'Ep 1', map50: 75.5, map50_95: 36.5 },
    { epoch: 'Ep 2', map50: 69.5, map50_95: 34.0 },
    { epoch: 'Ep 3', map50: 93.8, map50_95: 56.5 },
    { epoch: 'Ep 4', map50: 94.5, map50_95: 62.2 },
    { epoch: 'Ep 5', map50: 96.8, map50_95: 66.5 },
    { epoch: 'Ep 6', map50: 96.9, map50_95: 68.2 },
    { epoch: 'Ep 7', map50: 97.7, map50_95: 72.4 },
    { epoch: 'Ep 8', map50: 97.2, map50_95: 69.4 },
    { epoch: 'Ep 9', map50: 97.6, map50_95: 71.0 },
    { epoch: 'Ep 10', map50: 97.9, map50_95: 71.6 },
    { epoch: 'Ep 11', map50: 97.7, map50_95: 76.8 },
    { epoch: 'Ep 12', map50: 97.9, map50_95: 75.4 },
    { epoch: 'Ep 13', map50: 98.3, map50_95: 75.7 },
    { epoch: 'Ep 14', map50: 97.4, map50_95: 75.6 },
    { epoch: 'Ep 15', map50: 98.3, map50_95: 78.2 },
    { epoch: 'Ep 16', map50: 97.0, map50_95: 75.2 },
    { epoch: 'Ep 17', map50: 98.4, map50_95: 81.2 },
    { epoch: 'Ep 18', map50: 98.6, map50_95: 81.3 },
    { epoch: 'Ep 19', map50: 98.5, map50_95: 83.2 },
    { epoch: 'Ep 20', map50: 98.5, map50_95: 79.8 },
    { epoch: 'Ep 21', map50: 97.8, map50_95: 82.2 },
    { epoch: 'Ep 22', map50: 98.3, map50_95: 82.0 },
    { epoch: 'Ep 23', map50: 98.6, map50_95: 85.3 },
    { epoch: 'Ep 24', map50: 98.7, map50_95: 86.7 },
    { epoch: 'Ep 25', map50: 98.8, map50_95: 85.7 },
  ],
  precisionProgression: [
    { epoch: 'Ep 1', precision: 74.8, recall: 74.0 },
    { epoch: 'Ep 2', precision: 58.0, recall: 74.6 },
    { epoch: 'Ep 3', precision: 91.0, recall: 93.3 },
    { epoch: 'Ep 4', precision: 93.5, recall: 94.7 },
    { epoch: 'Ep 5', precision: 94.3, recall: 95.8 },
    { epoch: 'Ep 6', precision: 94.7, recall: 96.1 },
    { epoch: 'Ep 7', precision: 95.6, recall: 97.0 },
    { epoch: 'Ep 8', precision: 95.8, recall: 97.1 },
    { epoch: 'Ep 9', precision: 96.1, recall: 97.3 },
    { epoch: 'Ep 10', precision: 95.9, recall: 96.9 },
    { epoch: 'Ep 11', precision: 95.7, recall: 97.3 },
    { epoch: 'Ep 12', precision: 95.5, recall: 97.0 },
    { epoch: 'Ep 13', precision: 95.8, recall: 97.2 },
    { epoch: 'Ep 14', precision: 96.2, recall: 97.1 },
    { epoch: 'Ep 15', precision: 96.2, recall: 97.5 },
    { epoch: 'Ep 16', precision: 93.2, recall: 96.1 },
    { epoch: 'Ep 17', precision: 96.2, recall: 97.5 },
    { epoch: 'Ep 18', precision: 96.5, recall: 97.5 },
    { epoch: 'Ep 19', precision: 96.5, recall: 97.4 },
    { epoch: 'Ep 20', precision: 96.7, recall: 97.3 },
    { epoch: 'Ep 21', precision: 96.1, recall: 97.5 },
    { epoch: 'Ep 22', precision: 96.4, recall: 97.3 },
    { epoch: 'Ep 23', precision: 97.2, recall: 97.6 },
    { epoch: 'Ep 24', precision: 97.2, recall: 98.1 },
    { epoch: 'Ep 25', precision: 97.4, recall: 98.5 },
  ],
  evaluationReport: [
    { className: 'Empty Bay', images: 1250, instances: 45626, precision: 97.3, recall: 97.0, f1Score: 97.1, map50: 98.7, map50_95: 87.7 },
    { className: 'Occupied Bay', images: 1193, instances: 39638, precision: 97.2, recall: 99.1, f1Score: 98.1, map50: 98.7, map50_95: 85.8 },
    { className: 'All Classes (Overall)', images: 1500, instances: 85264, precision: 97.3, recall: 98.0, f1Score: 97.6, map50: 98.7, map50_95: 86.7 },
  ],
  ablationSummary: {
    rawMap50: 98.71,
    claheMap50: 98.87,
    rawMap50_95: 86.81,
    claheMap50_95: 84.81,
    rawRecall: 98.05,
    claheRecall: 98.16,
  },
  softwareSpecs: {
    modelArchitecture: 'YOLOv11n (101 layers · 2.60M params · 6.4 GFLOPs)',
    trainingDataset: 'PKLot COCO Split (1,500 val imgs · 25 epochs)',
    backendStack: 'FastAPI + OpenCV CLAHE + Dijkstra',
  },
  yoloReady: false,
};
