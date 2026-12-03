import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Wrench, DollarSign, Loader2 } from 'lucide-react';
import { ADMIN_BOOKINGS_PAGE } from '../helper/constants';
import { STORAGE_KEYS } from '../../client/helper/constants';
import {resolveApiUrl} from "../../client/helper/mehtod.ts";

// The backend returns a flat object without the nested customer
interface Booking {
  id: number;
  customer_id: number;
  service_title: string;
  scheduled_at: string;
  total_price: string;
  status: string;
}

interface User {
  id: number;
  full_name: string;
}

export const AdminDashboardPage = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [users, setUsers] = useState<Record<number, string>>({}); // Map of ID -> Name
  const [servicesCount, setServicesCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);

    const fetchDashboardData = async () => {
      try {
        // Fetch Bookings, Services, and Users in parallel
        const [bookingsRes, servicesRes, usersRes] = await Promise.all([
          fetch(resolveApiUrl('http://localhost:8000/api/v1/admin/bookings?page_size=100'), {
            headers: { Authorization: `Bearer ${token}` }
          }),
          fetch(resolveApiUrl('http://localhost:8000/api/v1/services?page_size=100')),
          fetch(resolveApiUrl('http://localhost:8000/api/v1/admin/users?page_size=100'), {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        const bookingsData = await bookingsRes.json();
        const servicesData = await servicesRes.json();
        const usersData = await usersRes.json();

        if (bookingsRes.ok) setBookings(bookingsData.items || []);
        if (servicesRes.ok) setServicesCount(servicesData.total || 0);

        // Build a dictionary of userId -> full_name
        if (usersRes.ok && usersData.items) {
          const userMap: Record<number, string> = {};
          usersData.items.forEach((u: User) => {
            userMap[u.id] = u.full_name;
          });
          setUsers(userMap);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const pendingBookings = bookings.filter(b => b.status === 'PENDING');
  const completedBookings = bookings.filter(b => b.status === 'COMPLETED');
  const revenue = completedBookings.reduce((sum, b) => sum + parseFloat(b.total_price), 0);

  if (isLoading) {
    return <div className="flex justify-center py-12 text-slate-500"><Loader2 className="animate-spin mr-2" /> Loading dashboard...</div>;
  }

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
              <p className="text-2xl font-bold text-slate-900 tabular-nums">{bookings.length}</p>
              <p className="text-xs text-gray-500">All time</p>
            </div>
          </article>

          <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-2 shadow-sm">
            <header className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Pending Approvals</h2>
              <Clock size={20} className="text-orange-500" />
            </header>
            <div>
              <p className="text-2xl font-bold text-slate-900 tabular-nums">{pendingBookings.length}</p>
              <p className="text-xs text-gray-500">Awaiting confirmation</p>
            </div>
          </article>

          <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-2 shadow-sm">
            <header className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Total Services</h2>
              <Wrench size={20} className="text-sky-600" />
            </header>
            <div>
              <p className="text-2xl font-bold text-slate-900 tabular-nums">{servicesCount}</p>
              <p className="text-xs text-gray-500">In catalog</p>
            </div>
          </article>

          <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-2 shadow-sm">
            <header className="flex items-center justify-between">
              <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Completed Revenue</h2>
              <DollarSign size={20} className="text-green-600" />
            </header>
            <div>
              <p className="text-2xl font-bold text-slate-900 tabular-nums">${revenue.toFixed(2)}</p>
              <p className="text-xs text-gray-500">Across {completedBookings.length} completed orders</p>
            </div>
          </article>
        </section>

        {/* Bookings Requiring Action */}
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Recent Pending Bookings</h2>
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
              </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
              {pendingBookings.slice(0, 5).map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3.5 font-mono text-sm text-slate-900 tabular-nums">BK-{b.id.toString().padStart(4, '0')}</td>
                    {/* Look up the name from the user dictionary, fallback to ID if not found */}
                    <td className="px-4 py-3.5 text-sm text-slate-900">
                      {users[b.customer_id] || `Customer #${b.customer_id}`}
                    </td>
                    <td className="px-4 py-3.5 text-sm text-gray-500">{b.service_title}</td>
                    <td className="px-4 py-3.5">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-orange-100 text-orange-800 font-mono text-xs">
                      {b.status}
                    </span>
                    </td>
                  </tr>
              ))}
              {pendingBookings.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-sm text-gray-500">
                      No pending bookings require your attention right now.
                    </td>
                  </tr>
              )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
  );
};
