import { ParkingSlot, SlotStatus, VehicleCategory } from '../types';

const makeStationSlots = (
  stationId: string,
  configs: Array<{
    prefix: string;
    floor: string;
    zone: string;
    category: VehicleCategory;
    statuses: SlotStatus[];
  }>
): ParkingSlot[] => {
  const slots: ParkingSlot[] = [];
  let counter = 1;
  for (const cfg of configs) {
    cfg.statuses.forEach((status, idx) => {
      const code = `${cfg.prefix}${String(idx + 1).padStart(2, '0')}`;
      slots.push({
        id: `${stationId}-slot-${counter++}`,
        stationId,
        code,
        floor: cfg.floor,
        zone: cfg.zone,
        vehicleCategory: cfg.category,
        status,
        expectedReleaseAt:
          status === 'OCCUPIED'
            ? 'Today, 07:30 PM'
            : status === 'RESERVED'
            ? 'Reserved until 06:00 PM'
            : undefined,
        note: status === 'UNAVAILABLE' ? 'Routine maintenance & line repainting' : undefined,
        updatedAt: '2026-12-14T17:45:00Z',
      });
    });
  }
  return slots;
};

export const INITIAL_SLOTS: ParkingSlot[] = [
  ...makeStationSlots('stn-1', [
    {
      prefix: 'A',
      floor: 'Level B1',
      zone: 'Zone A',
      category: 'CAR',
      statuses: ['AVAILABLE', 'OCCUPIED', 'AVAILABLE', 'RESERVED', 'AVAILABLE', 'OCCUPIED', 'AVAILABLE', 'AVAILABLE'],
    },
    {
      prefix: 'E',
      floor: 'Level B1',
      zone: 'Zone EV',
      category: 'EV',
      statuses: ['AVAILABLE', 'OCCUPIED', 'AVAILABLE', 'AVAILABLE'],
    },
    {
      prefix: 'S',
      floor: 'Level B2',
      zone: 'Zone B',
      category: 'SUV',
      statuses: ['AVAILABLE', 'RESERVED', 'OCCUPIED', 'AVAILABLE', 'UNAVAILABLE', 'AVAILABLE'],
    },
    {
      prefix: 'B',
      floor: 'Ground',
      zone: 'Two-Wheeler',
      category: 'BIKE',
      statuses: ['AVAILABLE', 'AVAILABLE', 'OCCUPIED', 'AVAILABLE', 'AVAILABLE', 'RESERVED'],
    },
  ]),
  ...makeStationSlots('stn-2', [
    {
      prefix: 'A',
      floor: 'Ground',
      zone: 'Zone A',
      category: 'CAR',
      statuses: ['AVAILABLE', 'OCCUPIED', 'OCCUPIED', 'AVAILABLE', 'RESERVED', 'AVAILABLE'],
    },
    {
      prefix: 'B',
      floor: 'Ground',
      zone: 'Zone B',
      category: 'BIKE',
      statuses: ['AVAILABLE', 'AVAILABLE', 'OCCUPIED', 'AVAILABLE', 'AVAILABLE', 'UNAVAILABLE'],
    },
    {
      prefix: 'S',
      floor: 'Level 1',
      zone: 'Zone C',
      category: 'SUV',
      statuses: ['AVAILABLE', 'OCCUPIED', 'AVAILABLE', 'AVAILABLE'],
    },
  ]),
  ...makeStationSlots('stn-3', [
    {
      prefix: 'A',
      floor: 'Podium 1',
      zone: 'Tech Wing',
      category: 'CAR',
      statuses: ['AVAILABLE', 'AVAILABLE', 'OCCUPIED', 'RESERVED', 'AVAILABLE', 'AVAILABLE', 'OCCUPIED', 'AVAILABLE'],
    },
    {
      prefix: 'E',
      floor: 'Podium 1',
      zone: 'EV Bay',
      category: 'EV',
      statuses: ['AVAILABLE', 'AVAILABLE', 'OCCUPIED', 'AVAILABLE'],
    },
    {
      prefix: 'B',
      floor: 'Ground',
      zone: 'Two-Wheeler',
      category: 'BIKE',
      statuses: ['AVAILABLE', 'OCCUPIED', 'AVAILABLE', 'AVAILABLE', 'AVAILABLE', 'AVAILABLE'],
    },
  ]),
  ...makeStationSlots('stn-4', [
    {
      prefix: 'R',
      floor: 'Ground',
      zone: 'Platform Wing',
      category: 'CAR',
      statuses: ['OCCUPIED', 'AVAILABLE', 'RESERVED', 'AVAILABLE', 'OCCUPIED', 'AVAILABLE'],
    },
    {
      prefix: 'B',
      floor: 'Ground',
      zone: 'Express Bike',
      category: 'BIKE',
      statuses: ['AVAILABLE', 'AVAILABLE', 'OCCUPIED', 'AVAILABLE', 'UNAVAILABLE', 'AVAILABLE'],
    },
  ]),
  ...makeStationSlots('stn-5', [
    {
      prefix: 'M',
      floor: 'Basement 1',
      zone: 'Luxury Wing',
      category: 'CAR',
      statuses: ['AVAILABLE', 'OCCUPIED', 'RESERVED', 'AVAILABLE', 'OCCUPIED', 'AVAILABLE'],
    },
    {
      prefix: 'E',
      floor: 'Basement 1',
      zone: 'EV Pod',
      category: 'EV',
      statuses: ['AVAILABLE', 'OCCUPIED', 'AVAILABLE', 'AVAILABLE'],
    },
    {
      prefix: 'S',
      floor: 'Basement 2',
      zone: 'SUV Zone',
      category: 'SUV',
      statuses: ['AVAILABLE', 'AVAILABLE', 'RESERVED', 'OCCUPIED'],
    },
  ]),
  ...makeStationSlots('stn-6', [
    {
      prefix: 'K',
      floor: 'Level B1',
      zone: 'Corporate A',
      category: 'CAR',
      statuses: ['OCCUPIED', 'AVAILABLE', 'AVAILABLE', 'RESERVED', 'AVAILABLE', 'OCCUPIED'],
    },
    {
      prefix: 'E',
      floor: 'Level B1',
      zone: 'EV Zone',
      category: 'EV',
      statuses: ['AVAILABLE', 'AVAILABLE', 'OCCUPIED', 'AVAILABLE'],
    },
  ]),
  ...makeStationSlots('stn-7', [
    {
      prefix: 'W',
      floor: 'Ground',
      zone: 'Main Lot',
      category: 'CAR',
      statuses: ['AVAILABLE', 'AVAILABLE', 'OCCUPIED', 'AVAILABLE', 'AVAILABLE', 'RESERVED'],
    },
    {
      prefix: 'B',
      floor: 'Ground',
      zone: 'Bike Shade',
      category: 'BIKE',
      statuses: ['AVAILABLE', 'AVAILABLE', 'AVAILABLE', 'OCCUPIED'],
    },
  ]),
  ...makeStationSlots('stn-8', [
    {
      prefix: 'M',
      floor: 'Ground',
      zone: 'Metro Gate',
      category: 'CAR',
      statuses: ['AVAILABLE', 'AVAILABLE', 'AVAILABLE', 'UNAVAILABLE'],
    },
    {
      prefix: 'B',
      floor: 'Ground',
      zone: 'Bike Hub',
      category: 'BIKE',
      statuses: ['AVAILABLE', 'AVAILABLE', 'AVAILABLE', 'AVAILABLE'],
    },
  ]),
];
