import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Loader2 } from 'lucide-react';
import { CLIENT_NEW_BOOKING_PAGE, CLIENT_SERVICES_PAGE } from '../helper/constants';
import {resolveApiUrl} from "../helper/mehtod.ts";

interface Booking {
  id: number;
  service_title: string;
  scheduled_at: string;
  total_price: string;
  status: string;
}

export const ClientBookingsPage = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBookings = async () => {
      const token = localStorage.getItem('token');

      try {
        const response = await fetch(resolveApiUrl('http://localhost:8000/api/v1/bookings'), {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || 'Failed to load bookings');
        }

        setBookings(data.items || []);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBookings();
  }, []);

  // Map backend statuses to your UI colors
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED': return 'bg-blue-100 text-blue-800';
      case 'PENDING': return 'bg-orange-100 text-orange-800';
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      case 'IN_PROGRESS': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Format date to "Dec 4, 2026 • 10:30 AM"
  const formatDateTime = (isoString: string) => {
    const d = new Date(isoString);
    const datePart = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const timePart = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    return `${datePart} • ${timePart}`;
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
          {isLoading ? (
              <div className="flex justify-center items-center py-12 text-slate-500">
                <Loader2 className="animate-spin mr-2" /> Loading your bookings...
              </div>
          ) : error ? (
              <div className="py-12 text-center text-red-500 font-semibold">
                {error}
              </div>
          ) : (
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
                      <td className="px-4 py-3.5 font-mono text-sm text-slate-900">
                        BK-{b.id.toString().padStart(4, '0')}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-slate-900 font-medium">{b.service_title}</td>
                      <td className="px-4 py-3.5 text-sm text-gray-500">{formatDateTime(b.scheduled_at)}</td>
                      <td className="px-4 py-3.5 text-sm text-slate-900">${parseFloat(b.total_price).toFixed(2)}</td>
                      <td className="px-4 py-3.5">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full font-mono text-xs ${getStatusColor(b.status)}`}>
                      {b.status}
                    </span>
                      </td>
                    </tr>
                ))}

                {/* Empty State */}
                {bookings.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-500">
                        You haven't made any bookings yet.
                        <br />
                        <Link to={CLIENT_SERVICES_PAGE} className="text-blue-700 hover:underline font-semibold mt-2 inline-block">
                          Browse our services to get started.
                        </Link>
                      </td>
                    </tr>
                )}
                </tbody>
              </table>
          )}
        </div>

        <div className="text-center pt-4">
          <Link to={CLIENT_SERVICES_PAGE} className="text-sm font-semibold text-blue-700 hover:underline">
            Browse more services →
          </Link>
        </div>
      </div>
  );
};
