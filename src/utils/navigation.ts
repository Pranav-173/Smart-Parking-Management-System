import { NavigationRoute, NavigationStep, ParkingSlot, SlotZone } from '../types/parking';

const LANE_Y: Record<SlotZone, number> = {
  A: 158,
  B: 158,
  C: 298,
  D: 438,
};

const ZONE_LABELS: Record<SlotZone, string> = {
  D: 'Row D (South Bay)',
  C: 'Row C (Central South)',
  B: 'Row B (Central North)',
  A: 'Row A (North Bay)',
};

const SPINE_DISTANCE: Record<SlotZone, number> = {
  D: 10,
  C: 24,
  B: 38,
  A: 44,
};

export function calculateRouteToSlot(
  slot: ParkingSlot,
  isRerouted = false,
  rerouteReason?: string
): NavigationRoute {
  const entryX = 60;
  const entryY = 520;
  const laneX = 75;
  const laneY = LANE_Y[slot.zone];
  const slotCenterX = slot.x + slot.width / 2;
  const slotCenterY = slot.y + slot.height / 2;

  const spineDist = SPINE_DISTANCE[slot.zone];
  const rowDist = 9 + (slot.number - 1) * 6;
  const arriveDist = 8;
  const totalDistance = spineDist + rowDist + arriveDist;
  const driveSeconds = Math.round(totalDistance / (10000 / 3600));
  const walkMinutes = Number(((totalDistance * 0.8) / 75).toFixed(1));

  const steps: NavigationStep[] = [
    {
      id: 1,
      instruction: 'Enter Lot via Gate 1',
      detail: `Proceed along West Access Avenue for ${spineDist}m`,
      distanceMeters: spineDist,
      icon: 'straight',
    },
    {
      id: 2,
      instruction: `Turn Right into ${ZONE_LABELS[slot.zone]}`,
      detail: `Drive down the lane past ${Math.max(0, slot.number - 1)} bays`,
      distanceMeters: rowDist,
      icon: 'right',
    },
    {
      id: 3,
      instruction: `Arrive at Slot ${slot.id}`,
      detail: `Pull into vacant bay ${slot.id} on your ${
        slot.zone === 'A' || slot.zone === 'C' ? 'left' : 'right'
      }`,
      distanceMeters: arriveDist,
      icon: 'arrive',
    },
  ];

  return {
    targetSlotId: slot.id,
    totalDistanceMeters: totalDistance,
    estimatedDriveSeconds: driveSeconds,
    estimatedWalkMinutes: walkMinutes,
    steps,
    pathPoints: [
      { x: entryX, y: entryY },
      { x: laneX, y: entryY },
      { x: laneX, y: laneY },
      { x: slotCenterX, y: laneY },
      { x: slotCenterX, y: slotCenterY },
    ],
    isRerouted,
    rerouteReason,
  };
}

export function findNearestVacantSlot(slots: ParkingSlot[]): ParkingSlot | null {
  const vacantSlots = slots.filter((s) => s.status === 'vacant');
  if (vacantSlots.length === 0) return null;
  return [...vacantSlots].sort((a, b) => a.distanceFromEntry - b.distanceFromEntry)[0];
}
