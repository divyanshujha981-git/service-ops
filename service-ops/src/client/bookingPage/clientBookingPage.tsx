import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { CLIENT_NEW_BOOKING_PAGE, CLIENT_SERVICES_PAGE } from '../helper/constants';

export const MyBookingsPage = () => {
  const bookings = [
    { id: 'BK-2048', service: 'Cloud Infrastructure Audit', scheduled: 'Dec 4, 2026 • 10:30 AM', amount: '$240.00', status: 'CONFIRMED', color: 'blue' },
    { id: 'BK-2047', service: 'PostgreSQL Query Optimization', scheduled: 'Dec 7, 2026 • 2:00 PM', amount: '$180.00', status: 'PENDING', color: 'orange' },
    { id: 'BK-2042', service: 'Next.js Performance Review', scheduled: 'Nov 24, 2026 • 4:00 PM', amount: '$145.00', status: 'COMPLETED', color: 'green' },
  ];

  const statusColor: Record<string, string> = {
    blue: 'bg-blue-100 text-blue-800',
    orange: 'bg-orange-100 text-orange-800',
    green: 'bg-green-100 text-green-800',
    red: 'bg-red-100 text-red-800',
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Bookings</h1>
          <p className="text-sm text-gray-500">View and manage your service bookings.</p>
        </div>
        <Link
          to={CLIENT_NEW_BOOKING_PAGE}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
        >
          <Plus size={16} /> New Booking
        </Link>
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
            {bookings.map((b) => (
              <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3.5 font-mono text-sm text-slate-900">{b.id}</td>
                <td className="px-4 py-3.5 text-sm text-slate-900 font-medium">{b.service}</td>
                <td className="px-4 py-3.5 text-sm text-gray-500">{b.scheduled}</td>
                <td className="px-4 py-3.5 text-sm text-slate-900">{b.amount}</td>
                <td className="px-4 py-3.5">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full font-mono text-xs ${statusColor[b.color]}`}>
                    {b.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="text-center pt-4">
        <Link to={CLIENT_SERVICES_PAGE} className="text-sm font-semibold text-blue-700 hover:underline">
          Browse more services →
        </Link>
      </div>
    </div>
  );
};
