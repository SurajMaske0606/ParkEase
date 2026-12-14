import React, { useMemo, useState } from 'react';
import { Building2, Eye, Power, ShieldAlert, UserCog } from 'lucide-react';
import { useDemo } from '../../contexts/DemoContext';
import { User, UserRole } from '../../types';
import { SearchBar } from '../../components/common/SearchBar';
import { DataTable, DataTableColumn } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { FormModal } from '../../components/common/FormModal';
import { formatDate } from '../../utils/formatters';

export const AdminUsersPage: React.FC = () => {
  const { store, currentUser, toggleUserStatus, updateUserRole, assignStationsToOperator } = useDemo();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | UserRole>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [assignModalUser, setAssignModalUser] = useState<User | null>(null);
  const [checkedStations, setCheckedStations] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.users.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
      if (statusFilter !== 'ALL' && u.status !== statusFilter) return false;
      if (
        q &&
        !u.name.toLowerCase().includes(q) &&
        !u.email.toLowerCase().includes(q) &&
        !u.vehicleNumber.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [store.users, search, roleFilter, statusFilter]);

  const openAssignModal = (u: User) => {
    setAssignModalUser(u);
    setCheckedStations(u.assignedStationIds);
  };

  const toggleStationCheck = (stationId: string) => {
    setCheckedStations((prev) =>
      prev.includes(stationId) ? prev.filter((id) => id !== stationId) : [...prev, stationId]
    );
  };

  const columns: DataTableColumn<User>[] = [
    {
      key: 'user',
      header: 'User',
      render: (u) => (
        <div>
          <p className="font-bold text-navy text-xs sm:text-sm">{u.name}</p>
          <p className="text-[11px] text-slate-500">{u.email}</p>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone / Vehicle',
      render: (u) => (
        <div className="text-xs">
          <p className="text-navy font-medium">{u.phone}</p>
          <p className="text-slate-500">{u.vehicleNumber}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => <StatusBadge status={u.role} />,
    },
    {
      key: 'status',
      header: 'Account',
      render: (u) => <StatusBadge status={u.status} />,
    },
    {
      key: 'stations',
      header: 'Assigned Stations',
      render: (u) => (
        <span className="text-xs text-slate-600">
          {u.role === 'OPERATOR' ? `${u.assignedStationIds.length} station(s)` : '—'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Controls',
      render: (u) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedUser(u)}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
            title="View profile"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>

          {u.role !== 'SUPER_ADMIN' && (
            <>
              <button
                type="button"
                onClick={() =>
                  updateUserRole(u.id, u.role === 'USER' ? 'OPERATOR' : 'USER')
                }
                className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"
                title="Toggle Driver / Operator role"
              >
                <UserCog className="h-3 w-3" />
                {u.role === 'USER' ? 'Make Operator' : 'Revoke Op'}
              </button>

              {u.role === 'OPERATOR' && (
                <button
                  type="button"
                  onClick={() => openAssignModal(u)}
                  className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2 py-1 text-[11px] font-semibold text-royal hover:bg-blue-100"
                >
                  <Building2 className="h-3 w-3" />
                  Assign
                </button>
              )}

              {u.id !== currentUser?.id && (
                <button
                  type="button"
                  onClick={() => toggleUserStatus(u.id)}
                  className={`rounded-lg p-1.5 ${
                    u.status === 'ACTIVE'
                      ? 'bg-red-50 text-red-600 hover:bg-red-100'
                      : 'bg-emerald-50 text-emeraldBrand hover:bg-emerald-100'
                  }`}
                  title={u.status === 'ACTIVE' ? 'Deactivate user' : 'Activate user'}
                >
                  <Power className="h-3.5 w-3.5" />
                </button>
              )}
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Users & Operators</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Manage driver & operator accounts, toggle account status, and assign parking facilities.
        </p>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-2.5 text-xs text-slate-700">
        <ShieldAlert className="h-4 w-4 text-royal shrink-0 mt-0.5" />
        <span>
          Security rule enforced: Super Admin privileges cannot be self-granted or escalated via user management.
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by name, email, or vehicle..."
          className="w-full sm:w-72"
        />
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as typeof roleFilter)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium"
        >
          <option value="ALL">All Roles</option>
          <option value="USER">Drivers (USER)</option>
          <option value="OPERATOR">Operators</option>
          <option value="SUPER_ADMIN">Super Admins</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium"
        >
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      <DataTable columns={columns} data={filtered} rowKey={(u) => u.id} />

      {/* View Profile Modal */}
      <FormModal
        open={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        title={selectedUser?.name ?? ''}
        subtitle={selectedUser?.email}
      >
        {selectedUser && (
          <div className="space-y-4 text-xs">
            <div className="flex gap-2">
              <StatusBadge status={selectedUser.role} />
              <StatusBadge status={selectedUser.status} />
            </div>
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4">
              <div>
                <span className="text-slate-400 block">Phone</span>
                <strong className="text-navy">{selectedUser.phone}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Default Vehicle</span>
                <strong className="text-navy">{selectedUser.vehicleNumber}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Joined</span>
                <strong className="text-navy">{formatDate(selectedUser.createdAt)}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Assigned Stations</span>
                <strong className="text-navy">{selectedUser.assignedStationIds.length}</strong>
              </div>
            </div>
          </div>
        )}
      </FormModal>

      {/* Assign Stations Modal */}
      <FormModal
        open={Boolean(assignModalUser)}
        onClose={() => setAssignModalUser(null)}
        title={`Assign Stations to ${assignModalUser?.name}`}
        subtitle="Select facilities managed by this operator"
      >
        <div className="space-y-4 text-xs">
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {store.stations.map((stn) => (
              <label
                key={stn.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 p-3 cursor-pointer hover:bg-slate-50"
              >
                <div>
                  <p className="font-bold text-navy">{stn.name}</p>
                  <p className="text-slate-500">
                    {stn.locality}, {stn.city}
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={checkedStations.includes(stn.id)}
                  onChange={() => toggleStationCheck(stn.id)}
                  className="h-4 w-4 rounded text-royal"
                />
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAssignModalUser(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (assignModalUser) {
                  assignStationsToOperator(assignModalUser.id, checkedStations);
                  setAssignModalUser(null);
                }
              }}
              className="rounded-xl bg-royal px-4 py-2 font-semibold text-white hover:bg-royal-600"
            >
              Save Assignments
            </button>
          </div>
        </div>
      </FormModal>
    </div>
  );
};
