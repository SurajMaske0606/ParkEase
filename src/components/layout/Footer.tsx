import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldAlert } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer id="contact" className="border-t border-slate-200 bg-navy text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo variant="light" showTagline />
            <p className="text-xs leading-relaxed text-slate-400">
              Smart Parking Management System connecting drivers, station operators, and platform
              administrators with transparent slot availability and digital QR passes.
            </p>
            <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-slate-300">
              <ShieldAlert className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <span>Frontend Interactive Demo Mode</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Platform</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/explore" className="hover:text-white transition">
                  Explore Parking
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition">
                  Driver Portal
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition">
                  Operator Console
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition">
                  Super Admin Panel
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Coverage (Demo)</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>Pune — Viman Nagar, FC Road, Hinjawadi</li>
              <li>Mumbai — Lower Parel, BKC</li>
              <li>Washim — Civil Lines Smart Hub</li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">Contact</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-royal" />
                <span>support@parkease.demo</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-royal" />
                <span>+91 20 6710 4400 (Demo)</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-royal" />
                <span>Pune, Maharashtra, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} ParkEase Smart Parking Management System. All demonstration records are fictional.</p>
          <p>Availability is operator-reported • No physical sensors are used</p>
        </div>
      </div>
    </footer>
  );
};
