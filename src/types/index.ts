export type UserRole = 'USER' | 'OPERATOR' | 'SUPER_ADMIN';
export type AccountStatus = 'ACTIVE' | 'INACTIVE';

export type VehicleCategory = 'CAR' | 'BIKE' | 'SUV' | 'EV';

export type StationApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
export type StationOperatingStatus = 'OPEN' | 'CLOSED' | 'MAINTENANCE';

export type SlotStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'UNAVAILABLE';

export type BookingDurationType = 'HOURLY' | 'DAILY' | 'MONTHLY';
export type BookingStatus = 'UPCOMING' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
export type PaymentMethod = 'PAY_AT_STATION' | 'ONLINE_DEMO';
export type PaymentStatus = 'PAID_DEMO' | 'PAY_AT_STATION' | 'PENDING' | 'REFUNDED_DEMO';

export type ComplaintCategory =
  | 'OVERCHARGING'
  | 'SLOT_UNAVAILABLE'
  | 'OPERATOR_BEHAVIOR'
  | 'PAYMENT_ISSUE'
  | 'APP_BUG'
  | 'OTHER';

export type ComplaintStatus = 'OPEN' | 'IN_REVIEW' | 'RESOLVED' | 'REJECTED';

export type NotificationType =
  | 'BOOKING_CONFIRMED'
  | 'BOOKING_CANCELLED'
  | 'CHECK_IN'
  | 'CHECK_OUT'
  | 'PAYMENT'
  | 'COMPLAINT_UPDATE'
  | 'STATION_APPROVAL';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  phone: string;
  vehicleNumber: string;
  role: UserRole;
  status: AccountStatus;
  assignedStationIds: string[];
  createdAt: string;
}

export interface StationPricing {
  hourly: number;
  daily: number;
  monthly: number;
}

export interface ParkingStation {
  id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  locality: string;
  state: string;
  postalCode: string;
  lat: number;
  lng: number;
  distanceKm: number;
  operatingHours: string;
  is24Hours: boolean;
  amenities: string[];
  vehicleCategories: VehicleCategory[];
  pricing: StationPricing;
  rating: number;
  reviewCount: number;
  images: string[];
  operatorId: string;
  operatorName: string;
  approvalStatus: StationApprovalStatus;
  operatingStatus: StationOperatingStatus;
  submittedAt: string;
  lastUpdated: string;
}

export interface ParkingSlot {
  id: string;
  stationId: string;
  code: string;
  floor: string;
  zone: string;
  vehicleCategory: VehicleCategory;
  status: SlotStatus;
  expectedReleaseAt?: string;
  note?: string;
  updatedAt: string;
}

export interface Booking {
  id: string;
  bookingCode: string;
  qrToken: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  stationId: string;
  stationName: string;
  stationAddress: string;
  slotId: string;
  slotCode: string;
  floor: string;
  zone: string;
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
  paymentStatus: PaymentStatus;
  status: BookingStatus;
  checkedInAt?: string;
  checkedOutAt?: string;
  createdAt: string;
}

export interface WalkInVehicle {
  id: string;
  stationId: string;
  stationName: string;
  slotId: string;
  slotCode: string;
  vehicleNumber: string;
  vehicleCategory: VehicleCategory;
  checkInTime: string;
  expectedCheckoutTime?: string;
  checkOutTime?: string;
  hourlyRate: number;
  calculatedAmount: number;
  paymentStatus: 'PAID_DEMO' | 'PENDING';
  status: 'PARKED' | 'CHECKED_OUT';
}

export interface Review {
  id: string;
  stationId: string;
  stationName: string;
  userId: string;
  userName: string;
  bookingId?: string;
  rating: number;
  comment: string;
  createdAt: string;
  operatorReply?: string;
  operatorReplyAt?: string;
}

export interface Complaint {
  id: string;
  userId: string;
  userName: string;
  stationId: string;
  stationName: string;
  bookingId?: string;
  category: ComplaintCategory;
  subject: string;
  description: string;
  status: ComplaintStatus;
  resolutionNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  userId?: string;
  targetRole?: UserRole;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
  link?: string;
}

export interface PlatformSettings {
  platformFeePercent: number;
  taxPercent: number;
  checkInEarlyMinutes: number;
  gracePeriodMinutes: number;
  turnoverBufferMinutes: number;
  autoApproveStations: boolean;
  defaultParkingPolicy: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  userRole: UserRole;
  action: string;
  entity: string;
  entityId: string;
  description: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}
