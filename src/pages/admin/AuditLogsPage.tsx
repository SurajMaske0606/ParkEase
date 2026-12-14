import React, { useMemo, useState } from 'react';
import { useDemo } from '../../contexts/DemoContext';
import { AuditLog, UserRole } from '../../types';
import { SearchBar } from '../../components/common/SearchBar';
import { DataTable, DataTableColumn } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Pagination } from '../../components/common/Pagination';
import { formatDateTime } from '../../utils/formatters';

const PAGE_SIZE = 8;

export const AuditLogsPage: React.FC = () => {
  const { store } = useDemo();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | UserRole>('ALL');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.auditLogs.filter((log) => {
      if (roleFilter !== 'ALL' && log.userRole !== roleFilter) return false;
      if (
        q &&
        !log.action.toLowerCase().includes(q) &&
        !log.user.toLowerCase().includes(q) &&
        !log.description.toLowerCase().includes(q) &&
        !log.entityId.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [store.auditLogs, search, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const columns: DataTableColumn<AuditLog>[] = [
    {
      key: 'ts',
      header: 'Timestamp',
      render: (l) => <span className="text-xs text-slate-500 whitespace-nowrap">{formatDateTime(l.timestamp)}</span>,
    },
    {
      key: 'user',
      header: 'Actor',
      render: (l) => (
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-navy">{l.user}</span>
          <StatusBadge status={l.userRole} />
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (l) => (
        <span className="font-mono text-xs font-bold text-royal bg-royal-50 px-2 py-0.5 rounded-md">
          {l.action}
        </span>
      ),
    },
    {
      key: 'entity',
      header: 'Entity',
      render: (l) => (
        <span className="text-xs font-medium text-navy">
          {l.entity} ({l.entityId})
        </span>
      ),
    },
    {
      key: 'desc',
      header: 'Description',
      render: (l) => <span className="text-xs text-slate-600">{l.description}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy">Audit Logs</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Chronological activity trail recorded from demo interactions across all three portals.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card">
        <SearchBar
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search actor, action, or description..."
          className="w-full sm:w-80"
        />
        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value as typeof roleFilter);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium"
        >
          <option value="ALL">All Roles</option>
          <option value="USER">Drivers</option>
          <option value="OPERATOR">Operators</option>
          <option value="SUPER_ADMIN">Super Admins</option>
        </select>
      </div>

      <DataTable columns={columns} data={paged} rowKey={(l) => l.id} />
      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
};
