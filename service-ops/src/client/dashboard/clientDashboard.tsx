import { Link } from 'react-router-dom';
import { Calendar, Clock, CheckCircle2 } from 'lucide-react';
import { CLIENT_SERVICES_PAGE, CLIENT_BOOKING_PAGE, CLIENT_SERVICE_DETAILS_PAGE } from '../helper/constants';

export const CustomerDashboardPage = () => {
  return (
    <div className="flex flex-col gap-8">
      {/* Welcome Section */}
      <section className="flex flex-col gap-1">
        <h2 className="text-2xl font-bold text-slate-900">Welcome back, Priya</h2>
        <p className="text-sm text-slate-500">
          Track your active service appointments and schedule new technical sessions.
        </p>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-2 shadow-sm">
          <header className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Active Bookings</h3>
            <Calendar size={18} className="text-blue-700" />
          </header>
          <div>
            <p className="text-2xl font-bold text-slate-900">2</p>
            <p className="text-xs text-gray-500">1 confirmed, 1 pending review</p>
          </div>
        </article>

        <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-2 shadow-sm">
          <header className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Next Scheduled Session</h3>
            <Clock size={18} className="text-blue-500" />
          </header>
          <div>
            <p className="text-2xl font-bold text-slate-900">Dec 4</p>
            <p className="text-xs text-gray-500">Cloud Infrastructure Audit • 10:30 AM</p>
          </div>
        </article>

        <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-2 shadow-sm">
          <header className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Completed Services</h3>
            <CheckCircle2 size={18} className="text-green-600" />
          </header>
          <div>
            <p className="text-2xl font-bold text-slate-900">5</p>
            <p className="text-xs text-gray-500">$1,185.00 total YTD spend</p>
          </div>
        </article>
      </section>

      {/* Recent Bookings */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Recent Bookings</h3>
          <Link to={CLIENT_BOOKING_PAGE} className="text-sm font-semibold text-blue-700 hover:underline">View all bookings</Link>
        </div>
        <div className="w-full overflow-x-auto rounded-xl bg-white border border-gray-200 shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500">Booking ID</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500">Service</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500">Scheduled</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500">Amount</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3.5 font-mono text-sm text-slate-900">BK-2048</td>
                <td className="px-4 py-3.5 text-sm text-slate-900 font-medium">Cloud Infrastructure Audit</td>
                <td className="px-4 py-3.5 text-sm text-gray-500">Dec 4, 2026 • 10:30 AM</td>
                <td className="px-4 py-3.5 text-sm text-slate-900">$240.00</td>
                <td className="px-4 py-3.5">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 font-mono text-xs">CONFIRMED</span>
                </td>
              </tr>
              <tr className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3.5 font-mono text-sm text-slate-900">BK-2047</td>
                <td className="px-4 py-3.5 text-sm text-slate-900 font-medium">PostgreSQL Query Optimization</td>
                <td className="px-4 py-3.5 text-sm text-gray-500">Dec 7, 2026 • 2:00 PM</td>
                <td className="px-4 py-3.5 text-sm text-slate-900">$180.00</td>
                <td className="px-4 py-3.5">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-orange-100 text-orange-800 font-mono text-xs">PENDING</span>
                </td>
              </tr>
              <tr className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3.5 font-mono text-sm text-slate-900">BK-2042</td>
                <td className="px-4 py-3.5 text-sm text-slate-900 font-medium">Next.js Performance Review</td>
                <td className="px-4 py-3.5 text-sm text-gray-500">Nov 24, 2026 • 4:00 PM</td>
                <td className="px-4 py-3.5 text-sm text-slate-900">$145.00</td>
                <td className="px-4 py-3.5">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-green-100 text-green-800 font-mono text-xs">COMPLETED</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Popular Services */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Popular Services</h3>
          <Link to={CLIENT_SERVICES_PAGE} className="text-sm font-semibold text-blue-700 hover:underline">Explore catalog</Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col justify-between gap-4 shadow-sm">
            <div className="flex flex-col gap-2">
              <header className="flex items-start justify-between gap-4">
                <div>
                  <h4 className="text-lg font-bold text-slate-900">API Security Penetration Test</h4>
                  <p className="text-xs text-gray-500">Security • 180 mins</p>
                </div>
                <span className="text-base font-bold text-blue-700">$420.00</span>
              </header>
              <p className="text-sm text-gray-600">
                OWASP API Top 10 assessment covering JWT validation, RBAC enforcement, and rate-limiting resilience.
              </p>
            </div>
            <footer className="flex items-center justify-between pt-3 border-t border-gray-100">
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-green-100 text-green-800 text-xs font-semibold">Available</span>
              <Link to={CLIENT_SERVICE_DETAILS_PAGE.replace(':id', '1')} className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline">
                View Details <span aria-hidden="true">→</span>
              </Link>
            </footer>
          </article>

          <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col justify-between gap-4 shadow-sm">
            <div className="flex flex-col gap-2">
              <header className="flex items-start justify-between gap-4">
                <div>
                  <h4 className="text-lg font-bold text-slate-900">CI/CD Pipeline Setup</h4>
                  <p className="text-xs text-gray-500">DevOps • 150 mins</p>
                </div>
                <span className="text-base font-bold text-blue-700">$310.00</span>
              </header>
              <p className="text-sm text-gray-600">
                Automated Docker build, Pytest suite execution, and zero-downtime deployment workflow configuration.
              </p>
            </div>
            <footer className="flex items-center justify-between pt-3 border-t border-gray-100">
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-green-100 text-green-800 text-xs font-semibold">Available</span>
              <Link to={CLIENT_SERVICE_DETAILS_PAGE.replace(':id', '4')} className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline">
                View Details <span aria-hidden="true">→</span>
              </Link>
            </footer>
          </article>
        </div>
      </section>
    </div>
  );
};
