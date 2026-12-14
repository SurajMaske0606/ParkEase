import { Complaint } from '../types';

export const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: 'cmp-1',
    userId: 'usr-driver-1',
    userName: 'Aarav Kulkarni',
    stationId: 'stn-4',
    stationName: 'Pune Junction Railway Station Parking',
    bookingId: 'PK-4018-PNQ',
    category: 'SLOT_UNAVAILABLE',
    subject: 'Assigned slot R03 was blocked by maintenance cones',
    description:
      'When I arrived near Platform Wing, slot R03 had maintenance cones placed around it. The gate attendant reassigned me to R02 after 10 minutes.',
    status: 'RESOLVED',
    resolutionNotes: 'Operator updated slot R03 maintenance schedule and issued goodwill fee credit.',
    createdAt: '2026-12-05T09:15:00Z',
    updatedAt: '2026-12-06T14:20:00Z',
  },
  {
    id: 'cmp-2',
    userId: 'usr-driver-2',
    userName: 'Sneha Deshmukh',
    stationId: 'stn-5',
    stationName: 'Central Mall Parking, Mumbai',
    bookingId: 'PK-5190-MUM',
    category: 'OVERCHARGING',
    subject: 'Clarification on weekend hourly tariff breakdown',
    description:
      'Wanted confirmation on whether the platform fee applies per hour or per total booking value on hourly reservations.',
    status: 'IN_REVIEW',
    resolutionNotes: 'Billing team verifying invoice receipt details.',
    createdAt: '2026-12-13T16:40:00Z',
    updatedAt: '2026-12-14T10:15:00Z',
  },
  {
    id: 'cmp-3',
    userId: 'usr-driver-3',
    userName: 'Rohan Patil',
    stationId: 'stn-2',
    stationName: 'FC Road Central Parking',
    category: 'APP_BUG',
    subject: 'Filter reset after switching between map and list view',
    description: 'Price slider cleared briefly when toggling map view on mobile browser.',
    status: 'OPEN',
    createdAt: '2026-12-14T12:10:00Z',
    updatedAt: '2026-12-14T12:10:00Z',
  },
];
