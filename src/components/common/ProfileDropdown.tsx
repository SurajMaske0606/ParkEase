import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, ShieldCheck, User as UserIcon, Building2, Car } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDemo } from '../../contexts/DemoContext';
import { UserRole } from '../../types';

export const ProfileDropdown: React.FC = () => {
  const { currentUser, quickLogin, logout } = useDemo();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  if (!currentUser) return null;

  const initials = currentUser.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSwitchRole = (role: UserRole) => {
    const switched = quickLogin(role);
    setOpen(false);
    if (switched) {
      navigate(role === 'USER' ? '/user' : role === 'OPERATOR' ? '/operator' : '/admin');
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-left hover:bg-slate-50 transition"
      >
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-navy text-xs font-bold text-white">
          {initials}
        </div>
        <div className="hidden sm:block leading-tight">
          <p className="text-xs font-semibold text-navy">{currentUser.name}</p>
          <p className="text-[10px] text-slate-500">{currentUser.role.replace('_', ' ')}</p>
        </div>
        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-elevated z-40">
          <div className="border-b border-slate-100 px-3 py-2.5">
            <p className="text-xs font-semibold text-navy">{currentUser.name}</p>
            <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
          </div>

          <div className="py-1.5">
            <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Switch Demo Portal
            </p>
            <button
              type="button"
              onClick={() => handleSwitchRole('USER')}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Car className="h-4 w-4 text-royal" />
              Driver Portal
            </button>
            <button
              type="button"
              onClick={() => handleSwitchRole('OPERATOR')}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Building2 className="h-4 w-4 text-indigo-600" />
              Operator Portal
            </button>
            <button
              type="button"
              onClick={() => handleSwitchRole('SUPER_ADMIN')}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <ShieldCheck className="h-4 w-4 text-emeraldBrand" />
              Super Admin Portal
            </button>
          </div>

          {currentUser.role === 'USER' && (
            <div className="border-t border-slate-100 pt-1.5">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate('/user/profile');
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <UserIcon className="h-4 w-4 text-slate-500" />
                My Profile
              </button>
            </div>
          )}

          <div className="border-t border-slate-100 pt-1.5 mt-1">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                logout();
                navigate('/');
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
