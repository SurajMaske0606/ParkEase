import React, { useEffect, useState } from 'react';
import { RotateCcw, Save, Sliders } from 'lucide-react';
import { useDemo } from '../../contexts/DemoContext';
import { PlatformSettings } from '../../types';
import { ConfirmationModal } from '../../components/common/ConfirmationModal';

export const AdminSettingsPage: React.FC = () => {
  const { store, updateSettings, resetDemoData } = useDemo();
  const [form, setForm] = useState<PlatformSettings>(store.settings);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setForm(store.settings);
  }, [store.settings]);

  const isDirty = JSON.stringify(form) !== JSON.stringify(store.settings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Platform Settings</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Configure fee percentages, tax rates, check-in allowances, and demo environment controls.
          </p>
        </div>
        {isDirty && (
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
            Unsaved Changes
          </span>
        )}
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card space-y-6"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-navy border-b border-slate-100 pb-3">
          <Sliders className="h-4 w-4 text-royal" />
          Pricing & Operational Rules (Demo)
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Platform Fee (%)</label>
            <input
              type="number"
              min={0}
              max={30}
              value={form.platformFeePercent}
              onChange={(e) =>
                setForm((p) => ({ ...p, platformFeePercent: Number(e.target.value) }))
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Tax / GST (%)</label>
            <input
              type="number"
              min={0}
              max={30}
              value={form.taxPercent}
              onChange={(e) => setForm((p) => ({ ...p, taxPercent: Number(e.target.value) }))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Check-in Early Allowance (mins)
            </label>
            <input
              type="number"
              min={0}
              max={120}
              value={form.checkInEarlyMinutes}
              onChange={(e) =>
                setForm((p) => ({ ...p, checkInEarlyMinutes: Number(e.target.value) }))
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Grace Period (mins)
            </label>
            <input
              type="number"
              min={0}
              max={60}
              value={form.gracePeriodMinutes}
              onChange={(e) =>
                setForm((p) => ({ ...p, gracePeriodMinutes: Number(e.target.value) }))
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Turnover Buffer (mins)
            </label>
            <input
              type="number"
              min={0}
              max={60}
              value={form.turnoverBufferMinutes}
              onChange={(e) =>
                setForm((p) => ({ ...p, turnoverBufferMinutes: Number(e.target.value) }))
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
            />
          </div>

          <div className="flex items-center pt-5">
            <label className="inline-flex items-center gap-2.5 cursor-pointer font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={form.autoApproveStations}
                onChange={(e) =>
                  setForm((p) => ({ ...p, autoApproveStations: e.target.checked }))
                }
                className="h-4 w-4 rounded text-royal"
              />
              Auto-Approve New Stations
            </label>
          </div>
        </div>

        <div className="text-xs">
          <label className="block font-semibold text-slate-700 mb-1">
            Default Parking Policy Notice
          </label>
          <textarea
            rows={3}
            value={form.defaultParkingPolicy}
            onChange={(e) => setForm((p) => ({ ...p, defaultParkingPolicy: e.target.value }))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-royal px-5 py-2.5 text-sm font-semibold text-white hover:bg-royal-600 shadow-sm"
          >
            <Save className="h-4 w-4" />
            Save Settings
          </button>
        </div>
      </form>

      {/* Reset Demo Data */}
      <div className="rounded-2xl border border-red-200 bg-white p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-navy">Reset Demonstration Data</h3>
          <p className="text-xs text-slate-500 mt-1">
            Restores all stations, parking slots, bookings, walk-ins, complaints, reviews, and audit
            logs back to initial default mock data.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-100 shrink-0"
        >
          <RotateCcw className="h-4 w-4" />
          Reset Demo Data
        </button>
      </div>

      <ConfirmationModal
        open={confirmReset}
        title="Reset All Demo Data?"
        description="This clears your localStorage demo changes and restores the default seed state."
        confirmLabel="Yes, Reset Demo Data"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetDemoData();
          setConfirmReset(false);
        }}
      />
    </div>
  );
};
