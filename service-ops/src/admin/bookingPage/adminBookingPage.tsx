import  { useState } from 'react';
import { Search } from 'lucide-react';

export const AdminBookingPage = () => {
  const [activeFilter, setActiveFilter] = useState('All');

  const filters = [
    { label: 'All (42)', value: 'All' },
    { label: 'PENDING (4)', value: 'PENDING' },
    { label: 'CONFIRMED (2)', value: 'CONFIRMED' },
    { label: 'IN_PROGRESS (1)', value: 'IN_PROGRESS' },
    { label: 'COMPLETED (34)', value: 'COMPLETED' },
  ];

  const bookings = [
    {
      id: 'BK-2047',
      customer: 'Priya Nair',
      service: 'PostgreSQL Query Optimization',
      scheduled: 'Dec 7, 2026 • 2:00 PM',
      status: 'PENDING',
      statusColor: 'bg-orange-100 text-orange-800',
      actions: (
        <>
          <button className="px-3 py-1.5 rounded bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800">Confirm</button>
          <button className="px-3 py-1.5 rounded bg-red-100 text-red-800 text-xs font-semibold hover:bg-red-600 hover:text-white">Cancel</button>
        </>
      ),
    },
    {
      id: 'BK-2048',
      customer: 'Priya Nair',
      service: 'Cloud Infrastructure Audit',
      scheduled: 'Dec 4, 2026 • 10:30 AM',
      status: 'CONFIRMED',
      statusColor: 'bg-blue-100 text-blue-800',
      actions: (
        <>
          <button className="px-3 py-1.5 rounded bg-blue-100 text-blue-900 text-xs font-semibold hover:bg-slate-900 hover:text-white">In Progress</button>
          <button className="px-3 py-1.5 rounded bg-red-100 text-red-800 text-xs font-semibold hover:bg-red-600 hover:text-white">Cancel</button>
        </>
      ),
    },
    {
      id: 'BK-2046',
      customer: 'Rohan Verma',
      service: 'API Security Penetration Test',
      scheduled: 'Dec 2, 2026 • 11:00 AM',
      status: 'IN_PROGRESS',
      statusColor: 'bg-indigo-100 text-indigo-800',
      actions: (
        <button className="px-3 py-1.5 rounded bg-green-100 text-green-800 text-xs font-semibold hover:bg-green-700 hover:text-white">Complete</button>
      ),
    },
    {
      id: 'BK-2042',
      customer: 'Priya Nair',
      service: 'Next.js Performance Review',
      scheduled: 'Nov 24, 2026 • 4:00 PM',
      status: 'COMPLETED',
      statusColor: 'bg-green-100 text-green-800',
      actions: <span className="text-xs text-gray-400">Locked (Final)</span>,
    },
    {
      id: 'BK-2039',
      customer: 'Priya Nair',
      service: 'CI/CD Pipeline Setup',
      scheduled: 'Nov 19, 2026 • 9:30 AM',
      status: 'CANCELLED',
      statusColor: 'bg-red-100 text-red-800',
      actions: <span className="text-xs text-gray-400">Locked (Final)</span>,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Filter Toolbar */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {filters.map((f) => (
            <button
              key={f.value}
              onClick={() => setActiveFilter(f.value)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                activeFilter === f.value
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div>
          <input
            type="date"
            defaultValue="2026-12-04"
            aria-label="Filter by date"
            className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
          />
        </div>
      </section>

      {/* Table */}
      <div className="w-full rounded-xl bg-white border border-gray-200 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search size={18} className="text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              placeholder="Search by booking ID, customer, or service..."
              className="w-full rounded-lg border border-gray-300 bg-gray-50 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
            />
          </div>
          <span className="text-xs text-gray-500 tabular-nums">Showing 1–5 of 42</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500">Booking ID</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500">Customer</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500">Service</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500">Scheduled</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500">Status</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500 text-right">Valid Transitions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3.5 font-mono text-sm text-slate-900 tabular-nums">{b.id}</td>
                  <td className="px-4 py-3.5 text-sm text-slate-900">{b.customer}</td>
                  <td className="px-4 py-3.5 text-sm text-gray-500">{b.service}</td>
                  <td className="px-4 py-3.5 text-sm text-gray-500 tabular-nums">{b.scheduled}</td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full font-mono text-xs ${b.statusColor}`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right space-x-2">{b.actions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between bg-gray-50">
          <span className="text-xs text-gray-500 tabular-nums">Page 1 of 9</span>
          <div className="flex items-center gap-2">
            <button
              disabled
              className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-400 cursor-not-allowed"
            >
              Previous
            </button>
            <button className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-semibold text-slate-900 hover:bg-gray-100">
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
