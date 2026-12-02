import { Link } from 'react-router-dom';
import { Calendar, Clock, Wrench, DollarSign } from 'lucide-react';
import { ADMIN_BOOKINGS_PAGE } from '../helper/constants';

export const AdminDashboardPage = () => {
  return (
    <div className="flex flex-col gap-8">
      {/* KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-2 shadow-sm">
          <header className="flex items-center justify-between">
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Total Bookings</h2>
            <Calendar size={20} className="text-blue-700" />
          </header>
          <div>
            <p className="text-2xl font-bold text-slate-900 tabular-nums">42</p>
            <p className="text-xs text-gray-500">+14% vs last 30 days</p>
          </div>
        </article>

        <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-2 shadow-sm">
          <header className="flex items-center justify-between">
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Pending Approvals</h2>
            <Clock size={20} className="text-orange-500" />
          </header>
          <div>
            <p className="text-2xl font-bold text-slate-900 tabular-nums">4</p>
            <p className="text-xs text-gray-500">Awaiting confirmation</p>
          </div>
        </article>

        <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-2 shadow-sm">
          <header className="flex items-center justify-between">
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Active Services</h2>
            <Wrench size={20} className="text-sky-600" />
          </header>
          <div>
            <p className="text-2xl font-bold text-slate-900 tabular-nums">5</p>
            <p className="text-xs text-gray-500">1 inactive in catalog</p>
          </div>
        </article>

        <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-2 shadow-sm">
          <header className="flex items-center justify-between">
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Monthly Revenue</h2>
            <DollarSign size={20} className="text-green-600" />
          </header>
          <div>
            <p className="text-2xl font-bold text-slate-900 tabular-nums">$9,840</p>
            <p className="text-xs text-gray-500">Across 34 completed orders</p>
          </div>
        </article>
      </section>

      {/* Bookings Requiring Action */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Bookings Requiring Action</h2>
          <Link to={ADMIN_BOOKINGS_PAGE} className="text-sm font-semibold text-blue-700 hover:underline">
            Manage all bookings
          </Link>
        </div>

        <div className="w-full overflow-x-auto rounded-xl bg-white border border-gray-200 shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500">Booking ID</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500">Customer</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500">Service</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500">Status</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500 text-right">Next Transition</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3.5 font-mono text-sm text-slate-900 tabular-nums">BK-2047</td>
                <td className="px-4 py-3.5 text-sm text-slate-900">Priya Nair</td>
                <td className="px-4 py-3.5 text-sm text-gray-500">PostgreSQL Query Optimization</td>
                <td className="px-4 py-3.5">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-orange-100 text-orange-800 font-mono text-xs">
                    PENDING
                  </span>
                </td>
                <td className="px-4 py-3.5 text-right space-x-2">
                  <button className="px-3 py-1.5 rounded bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800">Confirm</button>
                  <button className="px-3 py-1.5 rounded bg-red-100 text-red-800 text-xs font-semibold hover:bg-red-600 hover:text-white">Cancel</button>
                </td>
              </tr>
              <tr className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3.5 font-mono text-sm text-slate-900 tabular-nums">BK-2048</td>
                <td className="px-4 py-3.5 text-sm text-slate-900">Priya Nair</td>
                <td className="px-4 py-3.5 text-sm text-gray-500">Cloud Infrastructure Audit</td>
                <td className="px-4 py-3.5">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 font-mono text-xs">
                    CONFIRMED
                  </span>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <button className="px-3 py-1.5 rounded bg-blue-100 text-blue-900 text-xs font-semibold hover:bg-slate-900 hover:text-white">Start Progress</button>
                </td>
              </tr>
              <tr className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3.5 font-mono text-sm text-slate-900 tabular-nums">BK-2046</td>
                <td className="px-4 py-3.5 text-sm text-slate-900">Rohan Verma</td>
                <td className="px-4 py-3.5 text-sm text-gray-500">API Security Penetration Test</td>
                <td className="px-4 py-3.5">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800 font-mono text-xs">
                    IN_PROGRESS
                  </span>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <button className="px-3 py-1.5 rounded bg-green-100 text-green-800 text-xs font-semibold hover:bg-green-700 hover:text-white">Mark Completed</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
