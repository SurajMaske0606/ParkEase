import React from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  CalendarCheck,
  Heart,
  MessageSquareWarning,
  User as UserIcon,
  Building2,
  Layers,
  QrCode,
  Car,
  Star,
  Users,
  Sliders,
  ScrollText,
} from 'lucide-react';
import { useDemo } from '../contexts/DemoContext';
import { UserRole } from '../types';
import { DashboardLayout, SidebarNavItem } from '../components/layout/DashboardLayout';

// Public & Auth
import { LandingPage } from '../pages/public/LandingPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';

// Driver Portal
import { DriverOverviewPage } from '../pages/user/DriverOverviewPage';
import { ExploreParkingPage } from '../pages/user/ExploreParkingPage';
import { StationDetailsPage } from '../pages/user/StationDetailsPage';
import { BookingFlowPage } from '../pages/user/BookingFlowPage';
import { MyBookingsPage } from '../pages/user/MyBookingsPage';
import { FavouritesPage } from '../pages/user/FavouritesPage';
import { ComplaintsPage } from '../pages/user/ComplaintsPage';
import { ProfilePage } from '../pages/user/ProfilePage';

// Operator Portal
import { OperatorOverviewPage } from '../pages/operator/OperatorOverviewPage';
import { OperatorStationsPage } from '../pages/operator/OperatorStationsPage';
import { SlotManagementPage } from '../pages/operator/SlotManagementPage';
import { QRCheckInPage } from '../pages/operator/QRCheckInPage';
import { WalkInVehiclesPage } from '../pages/operator/WalkInVehiclesPage';
import { OperatorReviewsPage } from '../pages/operator/OperatorReviewsPage';

// Super Admin Portal
import { AdminOverviewPage } from '../pages/admin/AdminOverviewPage';
import { AdminStationsPage } from '../pages/admin/AdminStationsPage';
import { AdminUsersPage } from '../pages/admin/AdminUsersPage';
import { AdminBookingsPage } from '../pages/admin/AdminBookingsPage';
import { AdminComplaintsPage } from '../pages/admin/AdminComplaintsPage';
import { AdminSettingsPage } from '../pages/admin/AdminSettingsPage';
import { AuditLogsPage } from '../pages/admin/AuditLogsPage';

const DRIVER_NAV: SidebarNavItem[] = [
  { label: 'Overview', to: '/user', icon: LayoutDashboard, end: true },
  { label: 'Explore Parking', to: '/user/explore', icon: Compass },
  { label: 'My Bookings', to: '/user/bookings', icon: CalendarCheck },
  { label: 'Favourites', to: '/user/favourites', icon: Heart },
  { label: 'Complaints & Support', to: '/user/complaints', icon: MessageSquareWarning },
  { label: 'My Profile', to: '/user/profile', icon: UserIcon },
];

const OPERATOR_NAV: SidebarNavItem[] = [
  { label: 'Overview', to: '/operator', icon: LayoutDashboard, end: true },
  { label: 'My Stations', to: '/operator/stations', icon: Building2 },
  { label: 'Slot Management', to: '/operator/slots', icon: Layers },
  { label: 'QR Check-In Desk', to: '/operator/check-in', icon: QrCode },
  { label: 'Walk-In Vehicles', to: '/operator/walk-ins', icon: Car },
  { label: 'Reviews', to: '/operator/reviews', icon: Star },
];

const ADMIN_NAV: SidebarNavItem[] = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Stations', to: '/admin/stations', icon: Building2 },
  { label: 'Users & Operators', to: '/admin/users', icon: Users },
  { label: 'Bookings', to: '/admin/bookings', icon: CalendarCheck },
  { label: 'Complaints', to: '/admin/complaints', icon: MessageSquareWarning },
  { label: 'Platform Settings', to: '/admin/settings', icon: Sliders },
  { label: 'Audit Logs', to: '/admin/audit-logs', icon: ScrollText },
];

const RoleGuard: React.FC<{
  allowedRole: UserRole;
  portalName: string;
  badgeColor: string;
  navItems: SidebarNavItem[];
}> = ({ allowedRole, portalName, badgeColor, navItems }) => {
  const { currentUser } = useDemo();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (currentUser.role !== allowedRole) {
    const home =
      currentUser.role === 'OPERATOR'
        ? '/operator'
        : currentUser.role === 'SUPER_ADMIN'
        ? '/admin'
        : '/user';
    return <Navigate to={home} replace />;
  }
  return (
    <DashboardLayout portalName={portalName} portalBadgeColor={badgeColor} navItems={navItems}>
      <Outlet />
    </DashboardLayout>
  );
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Website */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/explore" element={<ExploreParkingPage isPublic />} />
      <Route path="/stations/:id" element={<StationDetailsPage isPublic />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Driver Portal */}
      <Route
        path="/user"
        element={
          <RoleGuard
            allowedRole="USER"
            portalName="Driver Portal"
            badgeColor="bg-blue-50 text-royal border-blue-200"
            navItems={DRIVER_NAV}
          />
        }
      >
        <Route index element={<DriverOverviewPage />} />
        <Route path="explore" element={<ExploreParkingPage />} />
        <Route path="station/:id" element={<StationDetailsPage />} />
        <Route path="book/:stationId" element={<BookingFlowPage />} />
        <Route path="bookings" element={<MyBookingsPage />} />
        <Route path="favourites" element={<FavouritesPage />} />
        <Route path="complaints" element={<ComplaintsPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      {/* Operator Portal */}
      <Route
        path="/operator"
        element={
          <RoleGuard
            allowedRole="OPERATOR"
            portalName="Operator Portal"
            badgeColor="bg-indigo-50 text-indigo-700 border-indigo-200"
            navItems={OPERATOR_NAV}
          />
        }
      >
        <Route index element={<OperatorOverviewPage />} />
        <Route path="stations" element={<OperatorStationsPage />} />
        <Route path="slots" element={<SlotManagementPage />} />
        <Route path="check-in" element={<QRCheckInPage />} />
        <Route path="walk-ins" element={<WalkInVehiclesPage />} />
        <Route path="reviews" element={<OperatorReviewsPage />} />
      </Route>

      {/* Super Admin Portal */}
      <Route
        path="/admin"
        element={
          <RoleGuard
            allowedRole="SUPER_ADMIN"
            portalName="Super Admin Console"
            badgeColor="bg-emerald-50 text-emeraldBrand border-emerald-200"
            navItems={ADMIN_NAV}
          />
        }
      >
        <Route index element={<AdminOverviewPage />} />
        <Route path="stations" element={<AdminStationsPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="bookings" element={<AdminBookingsPage />} />
        <Route path="complaints" element={<AdminComplaintsPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
        <Route path="audit-logs" element={<AuditLogsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
