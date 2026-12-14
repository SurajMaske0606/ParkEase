import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { Car, LogOut, Mail, Phone, Save, ShieldCheck, User as UserIcon } from 'lucide-react';
import { useDemo } from '../../contexts/DemoContext';
import { StatusBadge } from '../../components/common/StatusBadge';

const profileSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  phone: z.string().min(10, 'Phone number is required'),
  vehicleNumber: z.string().min(4, 'Vehicle registration is required'),
});

type ProfileValues = z.infer<typeof profileSchema>;

export const ProfilePage: React.FC = () => {
  const { currentUser, updateProfile, logout } = useDemo();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: currentUser?.name ?? '',
      phone: currentUser?.phone ?? '',
      vehicleNumber: currentUser?.vehicleNumber ?? '',
    },
  });

  if (!currentUser) return null;

  const onSubmit = (values: ProfileValues) => {
    updateProfile(values);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">My Profile</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Manage your driver details and default vehicle registration in localStorage.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-lg font-bold text-white">
              {currentUser.name
                .split(' ')
                .map((p) => p[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div>
              <h2 className="text-lg font-bold text-navy">{currentUser.name}</h2>
              <p className="text-xs text-slate-500">{currentUser.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={currentUser.role} />
            <StatusBadge status={currentUser.status} />
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  {...register('name')}
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm focus:border-royal focus:outline-none"
                />
              </div>
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address (Read-only)
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={currentUser.email}
                  readOnly
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-500 cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  {...register('phone')}
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm focus:border-royal focus:outline-none"
                />
              </div>
              {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Default Vehicle Registration
              </label>
              <div className="relative">
                <Car className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  {...register('vehicleNumber')}
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm uppercase focus:border-royal focus:outline-none"
                />
              </div>
              {errors.vehicleNumber && (
                <p className="mt-1 text-xs text-red-600">{errors.vehicleNumber.message}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
            <ShieldCheck className="h-4 w-4 text-emeraldBrand shrink-0" />
            <span>
              Account Type: <strong>Driver (Demo)</strong> — Changes persist locally in your browser.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-royal px-5 py-2.5 text-sm font-semibold text-white hover:bg-royal-600 shadow-sm"
            >
              <Save className="h-4 w-4" />
              {isDirty ? 'Save Changes' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
