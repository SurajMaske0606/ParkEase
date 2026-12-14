import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Lock, Mail, Car, Building2, ShieldCheck, ArrowRight, Info } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';
import { useDemo } from '../../contexts/DemoContext';
import { UserRole } from '../../types';

const loginSchema = z.object({
  email: z.string().email('Enter a valid demo email address'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const { login, quickLogin } = useDemo();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'driver@parkease.demo',
      password: 'demo123',
    },
  });

  const redirectByRole = (role: UserRole) => {
    if (role === 'OPERATOR') navigate('/operator');
    else if (role === 'SUPER_ADMIN') navigate('/admin');
    else navigate('/user');
  };

  const onSubmit = (values: LoginFormValues) => {
    setErrorMsg(null);
    const res = login(values.email, values.password);
    if (!res.ok || !res.data) {
      setErrorMsg(res.message ?? 'Login failed');
      return;
    }
    redirectByRole(res.data.role);
  };

  const handleQuickDemo = (role: UserRole) => {
    const user = quickLogin(role);
    if (user) redirectByRole(user.role);
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl border border-slate-200 bg-white shadow-elevated overflow-hidden">
        {/* Left Info Panel */}
        <div className="lg:col-span-5 bg-navy p-8 text-white flex flex-col justify-between">
          <div>
            <Link to="/">
              <BrandLogo variant="light" showTagline />
            </Link>
            <h2 className="mt-8 text-2xl font-bold">Welcome back to ParkEase</h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
              Sign in with our fictional demo accounts or use the instant portal buttons to explore
              Driver, Operator, and Super Admin workflows.
            </p>

            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 space-y-2.5 text-xs">
              <p className="font-semibold text-blue-300 flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5" />
                Demo Credentials (Password: demo123)
              </p>
              <button
                type="button"
                onClick={() => {
                  setValue('email', 'driver@parkease.demo');
                  setValue('password', 'demo123');
                }}
                className="w-full text-left rounded-lg bg-white/5 px-3 py-2 hover:bg-white/10 transition"
              >
                <span className="font-semibold text-white block">Driver</span>
                <span className="text-slate-300">driver@parkease.demo</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setValue('email', 'operator@parkease.demo');
                  setValue('password', 'demo123');
                }}
                className="w-full text-left rounded-lg bg-white/5 px-3 py-2 hover:bg-white/10 transition"
              >
                <span className="font-semibold text-white block">Operator</span>
                <span className="text-slate-300">operator@parkease.demo</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setValue('email', 'admin@parkease.demo');
                  setValue('password', 'demo123');
                }}
                className="w-full text-left rounded-lg bg-white/5 px-3 py-2 hover:bg-white/10 transition"
              >
                <span className="font-semibold text-white block">Super Admin</span>
                <span className="text-slate-300">admin@parkease.demo</span>
              </button>
            </div>
          </div>

          <p className="mt-6 text-[11px] text-slate-400">
            Simulated frontend authentication stored in browser localStorage.
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-10">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-navy">Sign In</h1>
            <Link to="/" className="text-xs font-medium text-royal hover:underline">
              Back to Home
            </Link>
          </div>

          {errorMsg && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  {...register('email')}
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/15"
                  placeholder="driver@parkease.demo"
                />
              </div>
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-10 text-sm focus:border-royal focus:outline-none focus:ring-2 focus:ring-royal/15"
                  placeholder="••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-royal py-2.5 text-sm font-semibold text-white hover:bg-royal-600 shadow-sm transition"
            >
              Sign In to Demo Portal
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick-access demo buttons */}
          <div className="mt-7 border-t border-slate-100 pt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              One-Click Quick Demo Access
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => handleQuickDemo('USER')}
                className="flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50/60 px-3 py-2.5 text-xs font-semibold text-royal hover:bg-blue-100/70 transition"
              >
                <Car className="h-4 w-4" />
                Continue as Driver
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('OPERATOR')}
                className="flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/60 px-3 py-2.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100/70 transition"
              >
                <Building2 className="h-4 w-4" />
                Continue as Operator
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('SUPER_ADMIN')}
                className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 px-3 py-2.5 text-xs font-semibold text-emeraldBrand hover:bg-emerald-100/70 transition"
              >
                <ShieldCheck className="h-4 w-4" />
                Continue as Super Admin
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-500">
            New driver?{' '}
            <Link to="/register" className="font-semibold text-royal hover:underline">
              Create a demo driver account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
