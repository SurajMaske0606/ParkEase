import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AuditLog,
  Booking,
  BookingDurationType,
  Complaint,
  ComplaintCategory,
  ComplaintStatus,
  NotificationItem,
  ParkingSlot,
  ParkingStation,
  PaymentMethod,
  PlatformSettings,
  Review,
  SlotStatus,
  StationApprovalStatus,
  ToastMessage,
  User,
  UserRole,
  VehicleCategory,
  WalkInVehicle,
} from '../types';
import {
  clearDemoStore,
  loadCurrentUserId,
  loadDemoStore,
  ParkEaseDemoStore,
  saveCurrentUserId,
  saveDemoStore,
} from '../services/demoService';
import { generateDemoId } from '../utils/formatters';

interface ActionResult<T = void> {
  ok: boolean;
  message?: string;
  data?: T;
}

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone: string;
  vehicleNumber: string;
}

interface CreateBookingPayload {
  stationId: string;
  slotId: string;
  vehicleNumber: string;
  vehicleCategory: VehicleCategory;
  durationType: BookingDurationType;
  bookingDate: string;
  startTime: string;
  endTime: string;
  baseAmount: number;
  platformFee: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
}

interface DemoContextValue {
  store: ParkEaseDemoStore;
  currentUser: User | null;
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
  // Auth
  login: (email: string, password: string) => ActionResult<User>;
  quickLogin: (role: UserRole) => User | null;
  registerUser: (payload: RegisterPayload) => ActionResult<User>;
  logout: () => void;
  updateProfile: (updates: { name: string; phone: string; vehicleNumber: string }) => ActionResult;
  // Favourites
  userFavourites: string[];
  toggleFavourite: (stationId: string) => void;
  // Bookings
  createBooking: (payload: CreateBookingPayload) => ActionResult<Booking>;
  cancelBooking: (bookingId: string) => ActionResult;
  checkInBooking: (bookingId: string) => ActionResult;
  checkOutBooking: (bookingId: string) => ActionResult;
  markBookingNoShow: (bookingId: string) => ActionResult;
  // Stations & Slots
  addStation: (station: Omit<ParkingStation, 'id' | 'rating' | 'reviewCount' | 'submittedAt' | 'lastUpdated' | 'approvalStatus' | 'operatorId' | 'operatorName'>) => ActionResult<ParkingStation>;
  updateStation: (stationId: string, updates: Partial<ParkingStation>) => ActionResult;
  updateStationApproval: (stationId: string, status: StationApprovalStatus, note?: string) => ActionResult;
  addSlot: (slot: Omit<ParkingSlot, 'id' | 'updatedAt'>) => ActionResult<ParkingSlot>;
  bulkCreateSlots: (params: {
    stationId: string;
    prefix: string;
    startNum: number;
    count: number;
    floor: string;
    zone: string;
    vehicleCategory: VehicleCategory;
  }) => ActionResult<number>;
  updateSlot: (slotId: string, updates: Partial<ParkingSlot>) => ActionResult;
  updateSlotStatus: (slotId: string, status: SlotStatus, expectedReleaseAt?: string, note?: string) => ActionResult;
  deleteSlot: (slotId: string) => ActionResult;
  // Walk-ins
  checkInWalkIn: (params: {
    stationId: string;
    slotId: string;
    vehicleNumber: string;
    vehicleCategory: VehicleCategory;
    expectedCheckoutTime?: string;
  }) => ActionResult<WalkInVehicle>;
  checkOutWalkIn: (walkInId: string) => ActionResult<WalkInVehicle>;
  // Reviews
  addReview: (params: { stationId: string; rating: number; comment: string; bookingId?: string }) => ActionResult;
  replyToReview: (reviewId: string, reply: string) => ActionResult;
  // Complaints
  submitComplaint: (params: {
    stationId: string;
    bookingId?: string;
    category: ComplaintCategory;
    subject: string;
    description: string;
  }) => ActionResult<Complaint>;
  updateComplaintStatus: (complaintId: string, status: ComplaintStatus, resolutionNotes?: string) => ActionResult;
  // Admin Users & Settings
  toggleUserStatus: (userId: string) => ActionResult;
  updateUserRole: (userId: string, role: 'USER' | 'OPERATOR') => ActionResult;
  assignStationsToOperator: (userId: string, stationIds: string[]) => ActionResult;
  updateSettings: (settings: PlatformSettings) => ActionResult;
  // Notifications
  visibleNotifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  // Reset
  resetDemoData: () => void;
}

const DemoContext = createContext<DemoContextValue | undefined>(undefined);

export const DemoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [store, setStore] = useState<ParkEaseDemoStore>(() => loadDemoStore());
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => loadCurrentUserId());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    saveDemoStore(store);
  }, [store]);

  useEffect(() => {
    saveCurrentUserId(currentUserId);
  }, [currentUserId]);

  const currentUser = useMemo(
    () => store.users.find((u) => u.id === currentUserId) ?? null,
    [store.users, currentUserId]
  );

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => {
        removeToast(id);
      }, 4200);
    },
    [removeToast]
  );

  const makeAuditLog = useCallback(
    (action: string, entity: string, entityId: string, description: string, actor?: User | null): AuditLog => {
      const u = actor ?? currentUser;
      return {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp: new Date().toISOString(),
        user: u?.name ?? 'Demo Guest',
        userRole: u?.role ?? 'USER',
        action,
        entity,
        entityId,
        description,
      };
    },
    [currentUser]
  );

  const login = useCallback(
    (email: string, password: string): ActionResult<User> => {
      const user = store.users.find(
        (u) => u.email.trim().toLowerCase() === email.trim().toLowerCase()
      );
      if (!user || user.password !== password) {
        return { ok: false, message: 'Invalid demo email or password.' };
      }
      if (user.status !== 'ACTIVE') {
        return { ok: false, message: 'This demo account has been deactivated by an administrator.' };
      }
      setCurrentUserId(user.id);
      addToast({ type: 'success', title: `Signed in as ${user.name}`, message: `Demo Role: ${user.role}` });
      return { ok: true, data: user };
    },
    [store.users, addToast]
  );

  const quickLogin = useCallback(
    (role: UserRole): User | null => {
      const demoEmail =
        role === 'USER'
          ? 'driver@parkease.demo'
          : role === 'OPERATOR'
          ? 'operator@parkease.demo'
          : 'admin@parkease.demo';
      const user =
        store.users.find((u) => u.email === demoEmail) ??
        store.users.find((u) => u.role === role && u.status === 'ACTIVE') ??
        null;
      if (!user) return null;
      setCurrentUserId(user.id);
      addToast({
        type: 'success',
        title: `Switched to ${user.name}`,
        message: `Active demo portal: ${role.replace('_', ' ')}`,
      });
      return user;
    },
    [store.users, addToast]
  );

  const registerUser = useCallback(
    (payload: RegisterPayload): ActionResult<User> => {
      const exists = store.users.some(
        (u) => u.email.trim().toLowerCase() === payload.email.trim().toLowerCase()
      );
      if (exists) {
        return { ok: false, message: 'An account with this email already exists in demo state.' };
      }
      const newUser: User = {
        id: `usr-${Date.now()}`,
        name: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
        password: payload.password,
        phone: payload.phone.trim(),
        vehicleNumber: payload.vehicleNumber.trim().toUpperCase(),
        role: 'USER',
        status: 'ACTIVE',
        assignedStationIds: [],
        createdAt: new Date().toISOString(),
      };
      setStore((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
        auditLogs: [
          makeAuditLog('USER_REGISTERED', 'User', newUser.id, `New driver account registered: ${newUser.email}`, newUser),
          ...prev.auditLogs,
        ],
      }));
      setCurrentUserId(newUser.id);
      addToast({ type: 'success', title: 'Demo Account Created', message: 'Welcome to ParkEase!' });
      return { ok: true, data: newUser };
    },
    [store.users, makeAuditLog, addToast]
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    addToast({ type: 'info', title: 'Signed out', message: 'You have exited the demo session.' });
  }, [addToast]);

  const updateProfile = useCallback(
    (updates: { name: string; phone: string; vehicleNumber: string }): ActionResult => {
      if (!currentUser) return { ok: false, message: 'No active user session.' };
      setStore((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                name: updates.name.trim(),
                phone: updates.phone.trim(),
                vehicleNumber: updates.vehicleNumber.trim().toUpperCase(),
              }
            : u
        ),
        auditLogs: [
          makeAuditLog('PROFILE_UPDATED', 'User', currentUser.id, `Updated profile details for ${updates.name}`),
          ...prev.auditLogs,
        ],
      }));
      addToast({ type: 'success', title: 'Profile Updated', message: 'Saved to local demo storage.' });
      return { ok: true };
    },
    [currentUser, makeAuditLog, addToast]
  );

  const userFavourites = useMemo(() => {
    if (!currentUser) return [];
    return store.favouritesByUser[currentUser.id] ?? [];
  }, [store.favouritesByUser, currentUser]);

  const toggleFavourite = useCallback(
    (stationId: string) => {
      if (!currentUser) {
        addToast({ type: 'warning', title: 'Sign in required', message: 'Log in as Driver to save favourites.' });
        return;
      }
      setStore((prev) => {
        const list = prev.favouritesByUser[currentUser.id] ?? [];
        const exists = list.includes(stationId);
        const updated = exists ? list.filter((id) => id !== stationId) : [...list, stationId];
        addToast({
          type: 'info',
          title: exists ? 'Removed from Favourites' : 'Saved to Favourites',
        });
        return {
          ...prev,
          favouritesByUser: {
            ...prev.favouritesByUser,
            [currentUser.id]: updated,
          },
        };
      });
    },
    [currentUser, addToast]
  );

  const createBooking = useCallback(
    (payload: CreateBookingPayload): ActionResult<Booking> => {
      if (!currentUser) {
        return { ok: false, message: 'Please log in as a driver to confirm a demo booking.' };
      }
      const station = store.stations.find((s) => s.id === payload.stationId);
      const slot = store.slots.find((sl) => sl.id === payload.slotId);
      if (!station || !slot) {
        return { ok: false, message: 'Selected station or slot was not found.' };
      }
      if (slot.status !== 'AVAILABLE') {
        return { ok: false, message: `Slot ${slot.code} is currently ${slot.status}. Please select an available slot.` };
      }
      const bookingCode = generateDemoId('PK');
      const newBooking: Booking = {
        id: `bk-${Date.now()}`,
        bookingCode,
        qrToken: `PARKEASE-DEMO-QR-${bookingCode}-${station.id.toUpperCase()}-${slot.code}`,
        userId: currentUser.id,
        customerName: currentUser.name,
        customerPhone: currentUser.phone,
        stationId: station.id,
        stationName: station.name,
        stationAddress: `${station.address}, ${station.city}`,
        slotId: slot.id,
        slotCode: slot.code,
        floor: slot.floor,
        zone: slot.zone,
        vehicleNumber: payload.vehicleNumber.toUpperCase(),
        vehicleCategory: payload.vehicleCategory,
        durationType: payload.durationType,
        bookingDate: payload.bookingDate,
        startTime: payload.startTime,
        endTime: payload.endTime,
        baseAmount: payload.baseAmount,
        platformFee: payload.platformFee,
        taxAmount: payload.taxAmount,
        totalAmount: payload.totalAmount,
        paymentMethod: payload.paymentMethod,
        paymentStatus: payload.paymentMethod === 'ONLINE_DEMO' ? 'PAID_DEMO' : 'PAY_AT_STATION',
        status: 'UPCOMING',
        createdAt: new Date().toISOString(),
      };

      const driverNotification: NotificationItem = {
        id: `ntf-${Date.now()}-1`,
        userId: currentUser.id,
        targetRole: 'USER',
        title: 'Demo Booking Confirmed',
        message: `Booking ${bookingCode} confirmed for Slot ${slot.code} at ${station.name}.`,
        type: 'BOOKING_CONFIRMED',
        read: false,
        createdAt: new Date().toISOString(),
        link: '/user/bookings',
      };

      const operatorNotification: NotificationItem = {
        id: `ntf-${Date.now()}-2`,
        targetRole: 'OPERATOR',
        title: 'New Booking Received',
        message: `${currentUser.name} reserved Slot ${slot.code} (${bookingCode}) at ${station.name}.`,
        type: 'BOOKING_CONFIRMED',
        read: false,
        createdAt: new Date().toISOString(),
        link: '/operator/check-in',
      };

      setStore((prev) => ({
        ...prev,
        bookings: [newBooking, ...prev.bookings],
        slots: prev.slots.map((sl) =>
          sl.id === slot.id
            ? {
                ...sl,
                status: 'RESERVED',
                expectedReleaseAt: `${payload.bookingDate} ${payload.endTime}`,
                updatedAt: new Date().toISOString(),
              }
            : sl
        ),
        notifications: [driverNotification, operatorNotification, ...prev.notifications],
        auditLogs: [
          makeAuditLog(
            'BOOKING_CREATED',
            'Booking',
            bookingCode,
            `Created demo booking at ${station.name} (Slot ${slot.code}) via ${payload.paymentMethod}.`
          ),
          ...prev.auditLogs,
        ],
      }));

      addToast({
        type: 'success',
        title: 'Booking Confirmed (Demo)',
        message: `Pass ${bookingCode} is ready in My Bookings.`,
      });
      return { ok: true, data: newBooking };
    },
    [currentUser, store.stations, store.slots, makeAuditLog, addToast]
  );

  const cancelBooking = useCallback(
    (bookingId: string): ActionResult => {
      const booking = store.bookings.find((b) => b.id === bookingId);
      if (!booking) return { ok: false, message: 'Booking not found.' };
      if (booking.status !== 'UPCOMING') {
        return { ok: false, message: 'Only upcoming bookings can be cancelled.' };
      }

      const ntf: NotificationItem = {
        id: `ntf-${Date.now()}`,
        userId: booking.userId,
        targetRole: 'USER',
        title: 'Booking Cancelled',
        message: `Booking ${booking.bookingCode} at ${booking.stationName} has been cancelled.`,
        type: 'BOOKING_CANCELLED',
        read: false,
        createdAt: new Date().toISOString(),
        link: '/user/bookings',
      };

      setStore((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: 'CANCELLED',
                paymentStatus: b.paymentStatus === 'PAID_DEMO' ? 'REFUNDED_DEMO' : b.paymentStatus,
              }
            : b
        ),
        slots: prev.slots.map((sl) =>
          sl.id === booking.slotId && sl.status === 'RESERVED'
            ? { ...sl, status: 'AVAILABLE', expectedReleaseAt: undefined, updatedAt: new Date().toISOString() }
            : sl
        ),
        notifications: [ntf, ...prev.notifications],
        auditLogs: [
          makeAuditLog(
            'BOOKING_CANCELLED',
            'Booking',
            booking.bookingCode,
            `Cancelled booking ${booking.bookingCode} and released Slot ${booking.slotCode}.`
          ),
          ...prev.auditLogs,
        ],
      }));
      addToast({ type: 'info', title: 'Booking Cancelled', message: `Slot ${booking.slotCode} released.` });
      return { ok: true };
    },
    [store.bookings, makeAuditLog, addToast]
  );

  const checkInBooking = useCallback(
    (bookingId: string): ActionResult => {
      const booking = store.bookings.find((b) => b.id === bookingId);
      if (!booking) return { ok: false, message: 'Booking not found.' };
      if (booking.status !== 'UPCOMING') {
        return { ok: false, message: `Cannot check in a booking with status ${booking.status}.` };
      }

      const activeWalkIn = store.walkIns.find((w) => w.slotId === booking.slotId && w.status === 'PARKED');
      if (activeWalkIn) {
        return {
          ok: false,
          message: `ACTIVE_VEHICLE_PRESENT: Slot ${booking.slotCode} currently has walk-in vehicle ${activeWalkIn.vehicleNumber}. Check out the walk-in vehicle first.`,
        };
      }

      const ntf: NotificationItem = {
        id: `ntf-${Date.now()}`,
        userId: booking.userId,
        targetRole: 'USER',
        title: 'Checked In at Gate',
        message: `Vehicle ${booking.vehicleNumber} checked into Slot ${booking.slotCode} at ${booking.stationName}.`,
        type: 'CHECK_IN',
        read: false,
        createdAt: new Date().toISOString(),
        link: '/user/bookings',
      };

      setStore((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId ? { ...b, status: 'ACTIVE', checkedInAt: new Date().toISOString() } : b
        ),
        slots: prev.slots.map((sl) =>
          sl.id === booking.slotId
            ? { ...sl, status: 'OCCUPIED', expectedReleaseAt: `${booking.bookingDate} ${booking.endTime}`, updatedAt: new Date().toISOString() }
            : sl
        ),
        notifications: [ntf, ...prev.notifications],
        auditLogs: [
          makeAuditLog('BOOKING_CHECK_IN', 'Booking', booking.bookingCode, `Checked in ${booking.vehicleNumber} to Slot ${booking.slotCode}.`),
          ...prev.auditLogs,
        ],
      }));
      addToast({ type: 'success', title: 'Vehicle Checked In', message: `${booking.bookingCode} is now ACTIVE.` });
      return { ok: true };
    },
    [store.bookings, store.walkIns, makeAuditLog, addToast]
  );

  const checkOutBooking = useCallback(
    (bookingId: string): ActionResult => {
      const booking = store.bookings.find((b) => b.id === bookingId);
      if (!booking) return { ok: false, message: 'Booking not found.' };
      if (booking.status !== 'ACTIVE') {
        return { ok: false, message: 'Only ACTIVE bookings can be checked out.' };
      }

      const ntf: NotificationItem = {
        id: `ntf-${Date.now()}`,
        userId: booking.userId,
        targetRole: 'USER',
        title: 'Checked Out & Completed',
        message: `Thank you for parking at ${booking.stationName}. Booking ${booking.bookingCode} is complete.`,
        type: 'CHECK_OUT',
        read: false,
        createdAt: new Date().toISOString(),
        link: '/user/bookings',
      };

      setStore((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: 'COMPLETED',
                checkedOutAt: new Date().toISOString(),
                paymentStatus: b.paymentStatus === 'PAY_AT_STATION' ? 'PAID_DEMO' : b.paymentStatus,
              }
            : b
        ),
        slots: prev.slots.map((sl) =>
          sl.id === booking.slotId
            ? { ...sl, status: 'AVAILABLE', expectedReleaseAt: undefined, updatedAt: new Date().toISOString() }
            : sl
        ),
        notifications: [ntf, ...prev.notifications],
        auditLogs: [
          makeAuditLog('BOOKING_CHECK_OUT', 'Booking', booking.bookingCode, `Checked out ${booking.vehicleNumber} from Slot ${booking.slotCode}.`),
          ...prev.auditLogs,
        ],
      }));
      addToast({ type: 'success', title: 'Vehicle Checked Out', message: `Slot ${booking.slotCode} is now AVAILABLE.` });
      return { ok: true };
    },
    [store.bookings, makeAuditLog, addToast]
  );

  const markBookingNoShow = useCallback(
    (bookingId: string): ActionResult => {
      const booking = store.bookings.find((b) => b.id === bookingId);
      if (!booking) return { ok: false, message: 'Booking not found.' };
      if (booking.status !== 'UPCOMING') {
        return { ok: false, message: 'Only upcoming bookings can be marked No-Show.' };
      }
      setStore((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) => (b.id === bookingId ? { ...b, status: 'NO_SHOW' } : b)),
        slots: prev.slots.map((sl) =>
          sl.id === booking.slotId
            ? { ...sl, status: 'AVAILABLE', expectedReleaseAt: undefined, updatedAt: new Date().toISOString() }
            : sl
        ),
        auditLogs: [
          makeAuditLog('BOOKING_NO_SHOW', 'Booking', booking.bookingCode, `Marked ${booking.bookingCode} as NO_SHOW and freed Slot ${booking.slotCode}.`),
          ...prev.auditLogs,
        ],
      }));
      addToast({ type: 'warning', title: 'Marked No-Show', message: `Slot ${booking.slotCode} released.` });
      return { ok: true };
    },
    [store.bookings, makeAuditLog, addToast]
  );

  const addStation = useCallback(
    (
      stationInput: Omit<
        ParkingStation,
        'id' | 'rating' | 'reviewCount' | 'submittedAt' | 'lastUpdated' | 'approvalStatus' | 'operatorId' | 'operatorName'
      >
    ): ActionResult<ParkingStation> => {
      const approvalStatus: StationApprovalStatus = store.settings.autoApproveStations ? 'APPROVED' : 'PENDING';
      const opId = currentUser?.id ?? 'usr-operator-1';
      const opName = currentUser?.name ?? 'Vikram Joshi';
      const newStation: ParkingStation = {
        ...stationInput,
        id: `stn-${Date.now()}`,
        rating: 4.5,
        reviewCount: 0,
        operatorId: opId,
        operatorName: opName,
        approvalStatus,
        submittedAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
      };

      const adminNtf: NotificationItem = {
        id: `ntf-${Date.now()}`,
        targetRole: 'SUPER_ADMIN',
        title: approvalStatus === 'APPROVED' ? 'Station Auto-Approved' : 'New Station Pending Approval',
        message: `${newStation.name} (${newStation.city}) submitted by ${opName}.`,
        type: 'STATION_APPROVAL',
        read: false,
        createdAt: new Date().toISOString(),
        link: '/admin/stations',
      };

      setStore((prev) => ({
        ...prev,
        stations: [newStation, ...prev.stations],
        users: prev.users.map((u) =>
          u.id === opId ? { ...u, assignedStationIds: [...u.assignedStationIds, newStation.id] } : u
        ),
        notifications: [adminNtf, ...prev.notifications],
        auditLogs: [
          makeAuditLog('STATION_CREATED', 'Station', newStation.id, `Added station ${newStation.name} (${approvalStatus}).`),
          ...prev.auditLogs,
        ],
      }));
      addToast({
        type: 'success',
        title: 'Station Submitted',
        message: approvalStatus === 'APPROVED' ? 'Station is live immediately.' : 'Submitted for Super Admin approval.',
      });
      return { ok: true, data: newStation };
    },
    [store.settings.autoApproveStations, currentUser, makeAuditLog, addToast]
  );

  const updateStation = useCallback(
    (stationId: string, updates: Partial<ParkingStation>): ActionResult => {
      setStore((prev) => ({
        ...prev,
        stations: prev.stations.map((s) =>
          s.id === stationId ? { ...s, ...updates, lastUpdated: new Date().toISOString() } : s
        ),
        auditLogs: [
          makeAuditLog('STATION_UPDATED', 'Station', stationId, `Updated station configuration for ${updates.name ?? stationId}.`),
          ...prev.auditLogs,
        ],
      }));
      addToast({ type: 'success', title: 'Station Updated', message: 'Changes saved to demo storage.' });
      return { ok: true };
    },
    [makeAuditLog, addToast]
  );

  const updateStationApproval = useCallback(
    (stationId: string, status: StationApprovalStatus, note?: string): ActionResult => {
      const station = store.stations.find((s) => s.id === stationId);
      if (!station) return { ok: false, message: 'Station not found.' };

      const opNtf: NotificationItem = {
        id: `ntf-${Date.now()}`,
        targetRole: 'OPERATOR',
        title: `Station ${status}`,
        message: `${station.name} was marked ${status}${note ? `: ${note}` : '.'}`,
        type: 'STATION_APPROVAL',
        read: false,
        createdAt: new Date().toISOString(),
        link: '/operator/stations',
      };

      setStore((prev) => ({
        ...prev,
        stations: prev.stations.map((s) =>
          s.id === stationId ? { ...s, approvalStatus: status, lastUpdated: new Date().toISOString() } : s
        ),
        notifications: [opNtf, ...prev.notifications],
        auditLogs: [
          makeAuditLog('STATION_APPROVAL_UPDATED', 'Station', stationId, `${station.name} set to ${status}${note ? ` (${note})` : ''}.`),
          ...prev.auditLogs,
        ],
      }));
      addToast({ type: 'success', title: `Station ${status}`, message: station.name });
      return { ok: true };
    },
    [store.stations, makeAuditLog, addToast]
  );

  const addSlot = useCallback(
    (slotInput: Omit<ParkingSlot, 'id' | 'updatedAt'>): ActionResult<ParkingSlot> => {
      const duplicate = store.slots.some(
        (sl) => sl.stationId === slotInput.stationId && sl.code.toLowerCase() === slotInput.code.trim().toLowerCase()
      );
      if (duplicate) {
        return { ok: false, message: `Slot code ${slotInput.code} already exists at this station.` };
      }
      const newSlot: ParkingSlot = {
        ...slotInput,
        code: slotInput.code.trim().toUpperCase(),
        id: `${slotInput.stationId}-slot-${Date.now()}`,
        updatedAt: new Date().toISOString(),
      };
      setStore((prev) => ({
        ...prev,
        slots: [...prev.slots, newSlot],
        auditLogs: [
          makeAuditLog('SLOT_CREATED', 'Slot', newSlot.code, `Created slot ${newSlot.code} (${newSlot.vehicleCategory}) at ${newSlot.stationId}.`),
          ...prev.auditLogs,
        ],
      }));
      addToast({ type: 'success', title: `Slot ${newSlot.code} Added` });
      return { ok: true, data: newSlot };
    },
    [store.slots, makeAuditLog, addToast]
  );

  const bulkCreateSlots = useCallback(
    (params: {
      stationId: string;
      prefix: string;
      startNum: number;
      count: number;
      floor: string;
      zone: string;
      vehicleCategory: VehicleCategory;
    }): ActionResult<number> => {
      const existingCodes = new Set(
        store.slots.filter((s) => s.stationId === params.stationId).map((s) => s.code.toUpperCase())
      );
      const created: ParkingSlot[] = [];
      for (let i = 0; i < params.count; i++) {
        const num = params.startNum + i;
        const code = `${params.prefix.trim().toUpperCase()}${String(num).padStart(2, '0')}`;
        if (!existingCodes.has(code)) {
          existingCodes.add(code);
          created.push({
            id: `${params.stationId}-slot-${Date.now()}-${i}`,
            stationId: params.stationId,
            code,
            floor: params.floor,
            zone: params.zone,
            vehicleCategory: params.vehicleCategory,
            status: 'AVAILABLE',
            updatedAt: new Date().toISOString(),
          });
        }
      }
      if (created.length === 0) {
        return { ok: false, message: 'All generated slot codes already exist at this station.' };
      }
      setStore((prev) => ({
        ...prev,
        slots: [...prev.slots, ...created],
        auditLogs: [
          makeAuditLog('SLOTS_BULK_CREATED', 'Slot', params.stationId, `Bulk created ${created.length} slots (${params.prefix} series).`),
          ...prev.auditLogs,
        ],
      }));
      addToast({ type: 'success', title: `Created ${created.length} Slots` });
      return { ok: true, data: created.length };
    },
    [store.slots, makeAuditLog, addToast]
  );

  const updateSlot = useCallback(
    (slotId: string, updates: Partial<ParkingSlot>): ActionResult => {
      setStore((prev) => ({
        ...prev,
        slots: prev.slots.map((sl) =>
          sl.id === slotId ? { ...sl, ...updates, updatedAt: new Date().toISOString() } : sl
        ),
        auditLogs: [
          makeAuditLog('SLOT_UPDATED', 'Slot', slotId, `Updated slot details for ${updates.code ?? slotId}.`),
          ...prev.auditLogs,
        ],
      }));
      addToast({ type: 'success', title: 'Slot Updated' });
      return { ok: true };
    },
    [makeAuditLog, addToast]
  );

  const updateSlotStatus = useCallback(
    (slotId: string, status: SlotStatus, expectedReleaseAt?: string, note?: string): ActionResult => {
      const slot = store.slots.find((sl) => sl.id === slotId);
      if (!slot) return { ok: false, message: 'Slot not found.' };

      const activeWalkIn = store.walkIns.find((w) => w.slotId === slotId && w.status === 'PARKED');
      const activeBooking = store.bookings.find((b) => b.slotId === slotId && b.status === 'ACTIVE');
      if (status !== 'OCCUPIED' && (activeWalkIn || activeBooking)) {
        return {
          ok: false,
          message: `ACTIVE_VEHICLE_PRESENT: Check out ${activeWalkIn?.vehicleNumber ?? activeBooking?.vehicleNumber} before freeing Slot ${slot.code}.`,
        };
      }

      setStore((prev) => ({
        ...prev,
        slots: prev.slots.map((sl) =>
          sl.id === slotId
            ? {
                ...sl,
                status,
                expectedReleaseAt: status === 'OCCUPIED' ? expectedReleaseAt || 'Unknown' : undefined,
                note: note ?? sl.note,
                updatedAt: new Date().toISOString(),
              }
            : sl
        ),
        auditLogs: [
          makeAuditLog('SLOT_STATUS_CHANGED', 'Slot', slot.code, `Slot ${slot.code} status changed to ${status}.`),
          ...prev.auditLogs,
        ],
      }));
      addToast({ type: 'success', title: `Slot ${slot.code} → ${status}` });
      return { ok: true };
    },
    [store.slots, store.walkIns, store.bookings, makeAuditLog, addToast]
  );

  const deleteSlot = useCallback(
    (slotId: string): ActionResult => {
      const slot = store.slots.find((sl) => sl.id === slotId);
      if (!slot) return { ok: false, message: 'Slot not found.' };
      const busy = store.walkIns.some((w) => w.slotId === slotId && w.status === 'PARKED') ||
        store.bookings.some((b) => b.slotId === slotId && (b.status === 'ACTIVE' || b.status === 'UPCOMING'));
      if (busy) {
        return {
          ok: false,
          message: `Cannot remove Slot ${slot.code} while an active or upcoming vehicle is assigned.`,
        };
      }
      setStore((prev) => ({
        ...prev,
        slots: prev.slots.filter((sl) => sl.id !== slotId),
        auditLogs: [
          makeAuditLog('SLOT_DELETED', 'Slot', slot.code, `Removed slot ${slot.code} from ${slot.stationId}.`),
          ...prev.auditLogs,
        ],
      }));
      addToast({ type: 'info', title: `Slot ${slot.code} Removed` });
      return { ok: true };
    },
    [store.slots, store.walkIns, store.bookings, makeAuditLog, addToast]
  );

  const checkInWalkIn = useCallback(
    (params: {
      stationId: string;
      slotId: string;
      vehicleNumber: string;
      vehicleCategory: VehicleCategory;
      expectedCheckoutTime?: string;
    }): ActionResult<WalkInVehicle> => {
      const station = store.stations.find((s) => s.id === params.stationId);
      const slot = store.slots.find((sl) => sl.id === params.slotId);
      if (!station || !slot) return { ok: false, message: 'Station or slot not found.' };
      if (slot.status !== 'AVAILABLE') {
        return { ok: false, message: `Slot ${slot.code} is not available.` };
      }

      const walkIn: WalkInVehicle = {
        id: `wk-${Date.now()}`,
        stationId: station.id,
        stationName: station.name,
        slotId: slot.id,
        slotCode: slot.code,
        vehicleNumber: params.vehicleNumber.trim().toUpperCase(),
        vehicleCategory: params.vehicleCategory,
        checkInTime: new Date().toISOString(),
        expectedCheckoutTime: params.expectedCheckoutTime || undefined,
        hourlyRate: station.pricing.hourly,
        calculatedAmount: station.pricing.hourly,
        paymentStatus: 'PENDING',
        status: 'PARKED',
      };

      setStore((prev) => ({
        ...prev,
        walkIns: [walkIn, ...prev.walkIns],
        slots: prev.slots.map((sl) =>
          sl.id === slot.id
            ? {
                ...sl,
                status: 'OCCUPIED',
                expectedReleaseAt: params.expectedCheckoutTime ? `Today, ${params.expectedCheckoutTime}` : 'Unknown release time',
                updatedAt: new Date().toISOString(),
              }
            : sl
        ),
        auditLogs: [
          makeAuditLog('WALKIN_CHECK_IN', 'WalkIn', walkIn.id, `Checked in walk-in ${walkIn.vehicleNumber} to Slot ${slot.code}.`),
          ...prev.auditLogs,
        ],
      }));
      addToast({ type: 'success', title: 'Walk-In Checked In', message: `${walkIn.vehicleNumber} → Slot ${slot.code}` });
      return { ok: true, data: walkIn };
    },
    [store.stations, store.slots, makeAuditLog, addToast]
  );

  const checkOutWalkIn = useCallback(
    (walkInId: string): ActionResult<WalkInVehicle> => {
      const walkIn = store.walkIns.find((w) => w.id === walkInId);
      if (!walkIn) return { ok: false, message: 'Walk-in record not found.' };
      if (walkIn.status === 'CHECKED_OUT') return { ok: false, message: 'Vehicle already checked out.' };

      const now = new Date();
      const diffHours = Math.max(
        1,
        Math.ceil((now.getTime() - new Date(walkIn.checkInTime).getTime()) / (1000 * 60 * 60))
      );
      const total = diffHours * walkIn.hourlyRate;
      const updated: WalkInVehicle = {
        ...walkIn,
        checkOutTime: now.toISOString(),
        calculatedAmount: total,
        paymentStatus: 'PAID_DEMO',
        status: 'CHECKED_OUT',
      };

      setStore((prev) => ({
        ...prev,
        walkIns: prev.walkIns.map((w) => (w.id === walkInId ? updated : w)),
        slots: prev.slots.map((sl) =>
          sl.id === walkIn.slotId
            ? { ...sl, status: 'AVAILABLE', expectedReleaseAt: undefined, updatedAt: now.toISOString() }
            : sl
        ),
        auditLogs: [
          makeAuditLog(
            'WALKIN_CHECK_OUT',
            'WalkIn',
            walkIn.id,
            `Checked out walk-in ${walkIn.vehicleNumber} from Slot ${walkIn.slotCode} (₹${total}).`
          ),
          ...prev.auditLogs,
        ],
      }));
      addToast({
        type: 'success',
        title: 'Walk-In Checked Out',
        message: `Collected ₹${total} (Demo) • Slot ${walkIn.slotCode} freed`,
      });
      return { ok: true, data: updated };
    },
    [store.walkIns, makeAuditLog, addToast]
  );

  const addReview = useCallback(
    (params: { stationId: string; rating: number; comment: string; bookingId?: string }): ActionResult => {
      if (!currentUser) return { ok: false, message: 'Please log in to leave a review.' };
      const station = store.stations.find((s) => s.id === params.stationId);
      if (!station) return { ok: false, message: 'Station not found.' };

      const newReview: Review = {
        id: `rev-${Date.now()}`,
        stationId: station.id,
        stationName: station.name,
        userId: currentUser.id,
        userName: currentUser.name,
        bookingId: params.bookingId,
        rating: params.rating,
        comment: params.comment.trim(),
        createdAt: new Date().toISOString(),
      };

      const stationReviews = [newReview, ...store.reviews.filter((r) => r.stationId === station.id)];
      const avgRating = Number(
        (stationReviews.reduce((sum, r) => sum + r.rating, 0) / stationReviews.length).toFixed(1)
      );

      setStore((prev) => ({
        ...prev,
        reviews: [newReview, ...prev.reviews],
        stations: prev.stations.map((s) =>
          s.id === station.id ? { ...s, rating: avgRating, reviewCount: s.reviewCount + 1 } : s
        ),
      }));
      addToast({ type: 'success', title: 'Review Posted', message: 'Thank you for sharing feedback.' });
      return { ok: true };
    },
    [currentUser, store.stations, store.reviews, addToast]
  );

  const replyToReview = useCallback(
    (reviewId: string, reply: string): ActionResult => {
      if (!reply.trim()) return { ok: false, message: 'Reply cannot be empty.' };
      setStore((prev) => ({
        ...prev,
        reviews: prev.reviews.map((r) =>
          r.id === reviewId
            ? { ...r, operatorReply: reply.trim(), operatorReplyAt: new Date().toISOString() }
            : r
        ),
        auditLogs: [
          makeAuditLog('REVIEW_REPLIED', 'Review', reviewId, `Operator replied to review ${reviewId}.`),
          ...prev.auditLogs,
        ],
      }));
      addToast({ type: 'success', title: 'Reply Published' });
      return { ok: true };
    },
    [makeAuditLog, addToast]
  );

  const submitComplaint = useCallback(
    (params: {
      stationId: string;
      bookingId?: string;
      category: ComplaintCategory;
      subject: string;
      description: string;
    }): ActionResult<Complaint> => {
      if (!currentUser) return { ok: false, message: 'Sign in required.' };
      const station = store.stations.find((s) => s.id === params.stationId);
      const newComplaint: Complaint = {
        id: `cmp-${Date.now()}`,
        userId: currentUser.id,
        userName: currentUser.name,
        stationId: params.stationId,
        stationName: station?.name ?? 'General Platform',
        bookingId: params.bookingId || undefined,
        category: params.category,
        subject: params.subject.trim(),
        description: params.description.trim(),
        status: 'OPEN',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const adminNtf: NotificationItem = {
        id: `ntf-${Date.now()}`,
        targetRole: 'SUPER_ADMIN',
        title: 'New Support Complaint',
        message: `${currentUser.name} submitted a complaint (${params.category.replace('_', ' ')}).`,
        type: 'COMPLAINT_UPDATE',
        read: false,
        createdAt: new Date().toISOString(),
        link: '/admin/complaints',
      };

      setStore((prev) => ({
        ...prev,
        complaints: [newComplaint, ...prev.complaints],
        notifications: [adminNtf, ...prev.notifications],
        auditLogs: [
          makeAuditLog('COMPLAINT_SUBMITTED', 'Complaint', newComplaint.id, `Complaint submitted: ${newComplaint.subject}`),
          ...prev.auditLogs,
        ],
      }));
      addToast({ type: 'success', title: 'Complaint Submitted', message: 'Track status in Complaints & Support.' });
      return { ok: true, data: newComplaint };
    },
    [currentUser, store.stations, makeAuditLog, addToast]
  );

  const updateComplaintStatus = useCallback(
    (complaintId: string, status: ComplaintStatus, resolutionNotes?: string): ActionResult => {
      const cmp = store.complaints.find((c) => c.id === complaintId);
      if (!cmp) return { ok: false, message: 'Complaint not found.' };

      const userNtf: NotificationItem = {
        id: `ntf-${Date.now()}`,
        userId: cmp.userId,
        targetRole: 'USER',
        title: `Complaint ${status.replace('_', ' ')}`,
        message: `Your ticket "${cmp.subject}" was updated to ${status.replace('_', ' ')}.`,
        type: 'COMPLAINT_UPDATE',
        read: false,
        createdAt: new Date().toISOString(),
        link: '/user/complaints',
      };

      setStore((prev) => ({
        ...prev,
        complaints: prev.complaints.map((c) =>
          c.id === complaintId
            ? {
                ...c,
                status,
                resolutionNotes: resolutionNotes?.trim() || c.resolutionNotes,
                updatedAt: new Date().toISOString(),
              }
            : c
        ),
        notifications: [userNtf, ...prev.notifications],
        auditLogs: [
          makeAuditLog('COMPLAINT_UPDATED', 'Complaint', complaintId, `Complaint ${complaintId} marked ${status}.`),
          ...prev.auditLogs,
        ],
      }));
      addToast({ type: 'success', title: `Ticket Marked ${status.replace('_', ' ')}` });
      return { ok: true };
    },
    [store.complaints, makeAuditLog, addToast]
  );

  const toggleUserStatus = useCallback(
    (userId: string): ActionResult => {
      if (currentUser?.id === userId) {
        return { ok: false, message: 'You cannot deactivate your own active Super Admin session.' };
      }
      const target = store.users.find((u) => u.id === userId);
      if (!target) return { ok: false, message: 'User not found.' };
      const nextStatus = target.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      setStore((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u)),
        auditLogs: [
          makeAuditLog('USER_STATUS_CHANGED', 'User', userId, `Set ${target.email} status to ${nextStatus}.`),
          ...prev.auditLogs,
        ],
      }));
      addToast({ type: 'info', title: `${target.name} → ${nextStatus}` });
      return { ok: true };
    },
    [currentUser, store.users, makeAuditLog, addToast]
  );

  const updateUserRole = useCallback(
    (userId: string, role: 'USER' | 'OPERATOR'): ActionResult => {
      const target = store.users.find((u) => u.id === userId);
      if (!target) return { ok: false, message: 'User not found.' };
      if (target.role === 'SUPER_ADMIN') {
        return { ok: false, message: 'Super Admin accounts cannot be downgraded in demo mode.' };
      }
      setStore((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === userId
            ? { ...u, role, assignedStationIds: role === 'USER' ? [] : u.assignedStationIds }
            : u
        ),
        auditLogs: [
          makeAuditLog('USER_ROLE_CHANGED', 'User', userId, `Changed ${target.email} role from ${target.role} to ${role}.`),
          ...prev.auditLogs,
        ],
      }));
      addToast({ type: 'success', title: 'Role Updated', message: `${target.name} is now ${role}` });
      return { ok: true };
    },
    [store.users, makeAuditLog, addToast]
  );

  const assignStationsToOperator = useCallback(
    (userId: string, stationIds: string[]): ActionResult => {
      const target = store.users.find((u) => u.id === userId);
      if (!target) return { ok: false, message: 'Operator not found.' };
      setStore((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, assignedStationIds: stationIds } : u)),
        stations: prev.stations.map((s) =>
          stationIds.includes(s.id) ? { ...s, operatorId: target.id, operatorName: target.name } : s
        ),
        auditLogs: [
          makeAuditLog(
            'OPERATOR_STATIONS_ASSIGNED',
            'User',
            userId,
            `Assigned ${stationIds.length} station(s) to ${target.name}.`
          ),
          ...prev.auditLogs,
        ],
      }));
      addToast({ type: 'success', title: 'Stations Assigned', message: `Updated assignments for ${target.name}` });
      return { ok: true };
    },
    [store.users, makeAuditLog, addToast]
  );

  const updateSettings = useCallback(
    (settings: PlatformSettings): ActionResult => {
      setStore((prev) => ({
        ...prev,
        settings,
        auditLogs: [
          makeAuditLog('SETTINGS_UPDATED', 'PlatformSettings', 'global', 'Updated platform fee, tax, and grace period settings.'),
          ...prev.auditLogs,
        ],
      }));
      addToast({ type: 'success', title: 'Platform Settings Saved', message: 'New rates apply to all future demo quotes.' });
      return { ok: true };
    },
    [makeAuditLog, addToast]
  );

  const visibleNotifications = useMemo(() => {
    if (!currentUser) return [];
    return store.notifications.filter(
      (n) =>
        (n.userId && n.userId === currentUser.id) ||
        (!n.userId && n.targetRole === currentUser.role)
    );
  }, [store.notifications, currentUser]);

  const markNotificationRead = useCallback((id: string) => {
    setStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;
    setStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        (n.userId && n.userId === currentUser.id) || (!n.userId && n.targetRole === currentUser.role)
          ? { ...n, read: true }
          : n
      ),
    }));
  }, [currentUser]);

  const resetDemoData = useCallback(() => {
    const fresh = clearDemoStore();
    setStore(fresh);
    addToast({ type: 'info', title: 'Demo Data Reset', message: 'All stations, slots, bookings, and logs restored to defaults.' });
  }, [addToast]);

  const value: DemoContextValue = {
    store,
    currentUser,
    toasts,
    addToast,
    removeToast,
    login,
    quickLogin,
    registerUser,
    logout,
    updateProfile,
    userFavourites,
    toggleFavourite,
    createBooking,
    cancelBooking,
    checkInBooking,
    checkOutBooking,
    markBookingNoShow,
    addStation,
    updateStation,
    updateStationApproval,
    addSlot,
    bulkCreateSlots,
    updateSlot,
    updateSlotStatus,
    deleteSlot,
    checkInWalkIn,
    checkOutWalkIn,
    addReview,
    replyToReview,
    submitComplaint,
    updateComplaintStatus,
    toggleUserStatus,
    updateUserRole,
    assignStationsToOperator,
    updateSettings,
    visibleNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    resetDemoData,
  };

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
};

export function useDemo(): DemoContextValue {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemo must be used within DemoProvider');
  return ctx;
}
