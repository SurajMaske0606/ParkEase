import {
  AuditLog,
  Booking,
  Complaint,
  NotificationItem,
  ParkingSlot,
  ParkingStation,
  PlatformSettings,
  Review,
  User,
  WalkInVehicle,
} from '../types';
import { INITIAL_USERS } from '../data/mockUsers';
import { INITIAL_STATIONS } from '../data/mockStations';
import { INITIAL_SLOTS } from '../data/mockSlots';
import { INITIAL_BOOKINGS } from '../data/mockBookings';
import { INITIAL_COMPLAINTS } from '../data/mockComplaints';
import { INITIAL_REVIEWS } from '../data/mockReviews';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SETTINGS,
  INITIAL_WALKINS,
} from '../data/mockExtras';

export interface ParkEaseDemoStore {
  users: User[];
  stations: ParkingStation[];
  slots: ParkingSlot[];
  bookings: Booking[];
  walkIns: WalkInVehicle[];
  reviews: Review[];
  complaints: Complaint[];
  notifications: NotificationItem[];
  settings: PlatformSettings;
  auditLogs: AuditLog[];
  favouritesByUser: Record<string, string[]>;
}

const STORAGE_KEY = 'parkease_demo_store_v1';
const AUTH_KEY = 'parkease_demo_current_user_id_v1';

export function getInitialDemoStore(): ParkEaseDemoStore {
  return {
    users: INITIAL_USERS,
    stations: INITIAL_STATIONS,
    slots: INITIAL_SLOTS,
    bookings: INITIAL_BOOKINGS,
    walkIns: INITIAL_WALKINS,
    reviews: INITIAL_REVIEWS,
    complaints: INITIAL_COMPLAINTS,
    notifications: INITIAL_NOTIFICATIONS,
    settings: INITIAL_SETTINGS,
    auditLogs: INITIAL_AUDIT_LOGS,
    favouritesByUser: {
      'usr-driver-1': ['stn-1', 'stn-3', 'stn-5'],
    },
  };
}

export function loadDemoStore(): ParkEaseDemoStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialDemoStore();
    const parsed = JSON.parse(raw) as Partial<ParkEaseDemoStore>;
    const defaults = getInitialDemoStore();
    return {
      users: parsed.users ?? defaults.users,
      stations: parsed.stations ?? defaults.stations,
      slots: parsed.slots ?? defaults.slots,
      bookings: parsed.bookings ?? defaults.bookings,
      walkIns: parsed.walkIns ?? defaults.walkIns,
      reviews: parsed.reviews ?? defaults.reviews,
      complaints: parsed.complaints ?? defaults.complaints,
      notifications: parsed.notifications ?? defaults.notifications,
      settings: parsed.settings ?? defaults.settings,
      auditLogs: parsed.auditLogs ?? defaults.auditLogs,
      favouritesByUser: parsed.favouritesByUser ?? defaults.favouritesByUser,
    };
  } catch {
    return getInitialDemoStore();
  }
}

export function saveDemoStore(store: ParkEaseDemoStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function loadCurrentUserId(): string | null {
  try {
    return localStorage.getItem(AUTH_KEY);
  } catch {
    return null;
  }
}

export function saveCurrentUserId(userId: string | null): void {
  try {
    if (userId) {
      localStorage.setItem(AUTH_KEY, userId);
    } else {
      localStorage.removeItem(AUTH_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearDemoStore(): ParkEaseDemoStore {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return getInitialDemoStore();
}
