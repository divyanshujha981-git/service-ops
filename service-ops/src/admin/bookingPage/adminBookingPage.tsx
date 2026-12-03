import { useState, useEffect } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { STORAGE_KEYS } from '../../client/helper/constants';
import {resolveApiUrl} from "../../client/helper/mehtod.ts";

// Note: The list endpoint returns a flat object, so we use customer_id
interface Booking {
  id: number;
  customer_id: number;
  service_title: string;
  scheduled_at: string;
  status: string;
  total_price: string;
}

interface User {
  id: number;
  full_name: string;
}

export const AdminBookingPage = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [users, setUsers] = useState<Record<number, string>>({}); // Map ID -> Name
  const [activeFilter, setActiveFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const filters = [
    { label: 'All', value: 'All' },
    { label: 'PENDING', value: 'PENDING' },
    { label: 'CONFIRMED', value: 'CONFIRMED' },
    { label: 'IN_PROGRESS', value: 'IN_PROGRESS' },
    { label: 'COMPLETED', value: 'COMPLETED' },
  ];

  const fetchData = async () => {
    setIsLoading(true);
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    try {
      // Fetch bookings and users in parallel
      const [bookingsRes, usersRes] = await Promise.all([
        fetch(resolveApiUrl('http://localhost:8000/api/v1/admin/bookings?page_size=100'), {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(resolveApiUrl('http://localhost:8000/api/v1/admin/users?page_size=100'), {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      const bookingsData = await bookingsRes.json();
      const usersData = await usersRes.json();

      if (bookingsRes.ok) setBookings(bookingsData.items || []);

      if (usersRes.ok && usersData.items) {
        const map: Record<number, string> = {};
        usersData.items.forEach((u: User) => {
          map[u.id] = u.full_name;
        });
        setUsers(map);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStatusUpdate = async (bookingId: number, newStatus: string) => {
    if (!window.confirm(`Are you sure you want to mark this booking as ${newStatus}?`)) return;

    setUpdatingId(bookingId);
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);

    try {
      const res = await fetch(resolveApiUrl(`http://localhost:8000/api/v1/admin/bookings/${bookingId}/status`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || 'Failed to update status');
      }

      await fetchData(); // Refresh the list
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} • ${d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
  };

  // Filter and Search using the users map
  const displayedBookings = bookings
      .filter(b => activeFilter === 'All' || b.status === activeFilter)
      .filter(b => {
        const customerName = users[b.customer_id] || '';
        return (
            b.id.toString().includes(search) ||
            customerName.toLowerCase().includes(search.toLowerCase()) ||
            b.service_title.toLowerCase().includes(search.toLowerCase())
        );
      });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-orange-100 text-orange-800';
      case 'CONFIRMED': return 'bg-blue-100 text-blue-800';
      case 'IN_PROGRESS': return 'bg-indigo-100 text-indigo-800';
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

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
        </section>

        {/* Table */}
        <div className="w-full rounded-xl bg-white border border-gray-200 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-4">
            <div className="relative w-full sm:w-80">
              <Search size={18} className="text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by booking ID, customer, or service..."
                  className="w-full rounded-lg border border-gray-300 bg-gray-50 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </div>
            <span className="text-xs text-gray-500 tabular-nums">Showing {displayedBookings.length} bookings</span>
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
              {isLoading ? (
                  <tr><td colSpan={6} className="text-center py-8 text-gray-500"><Loader2 className="animate-spin inline mr-2"/> Loading...</td></tr>
              ) : displayedBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3.5 font-mono text-sm text-slate-900 tabular-nums">BK-{b.id.toString().padStart(4, '0')}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-900">
                      {users[b.customer_id] || `Customer #${b.customer_id}`}
                    </td>
                    <td className="px-4 py-3.5 text-sm text-gray-500">{b.service_title}</td>
                    <td className="px-4 py-3.5 text-sm text-gray-500 tabular-nums">{formatDate(b.scheduled_at)}</td>
                    <td className="px-4 py-3.5">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full font-mono text-xs ${getStatusColor(b.status)}`}>
                      {b.status}
                    </span>
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-2">
                      {updatingId === b.id ? (
                          <Loader2 className="animate-spin inline text-gray-500 ml-auto" size={16} />
                      ) : (
                          <>
                            {b.status === 'PENDING' && (
                                <>
                                  <button onClick={() => handleStatusUpdate(b.id, 'CONFIRMED')} className="px-3 py-1.5 rounded bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800">Confirm</button>
                                  <button onClick={() => handleStatusUpdate(b.id, 'CANCELLED')} className="px-3 py-1.5 rounded bg-red-100 text-red-800 text-xs font-semibold hover:bg-red-600 hover:text-white">Cancel</button>
                                </>
                            )}
                            {b.status === 'CONFIRMED' && (
                                <>
                                  <button onClick={() => handleStatusUpdate(b.id, 'IN_PROGRESS')} className="px-3 py-1.5 rounded bg-blue-100 text-blue-900 text-xs font-semibold hover:bg-slate-900 hover:text-white">Start Progress</button>
                                  <button onClick={() => handleStatusUpdate(b.id, 'CANCELLED')} className="px-3 py-1.5 rounded bg-red-100 text-red-800 text-xs font-semibold hover:bg-red-600 hover:text-white">Cancel</button>
                                </>
                            )}
                            {b.status === 'IN_PROGRESS' && (
                                <button onClick={() => handleStatusUpdate(b.id, 'COMPLETED')} className="px-3 py-1.5 rounded bg-green-100 text-green-800 text-xs font-semibold hover:bg-green-700 hover:text-white">Complete</button>
                            )}
                            {(b.status === 'COMPLETED' || b.status === 'CANCELLED') && (
                                <span className="text-xs text-gray-400 font-medium">Locked (Final)</span>
                            )}
                          </>
                      )}
                    </td>
                  </tr>
              ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
  );
};
