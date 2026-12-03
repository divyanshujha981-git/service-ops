import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, CheckCircle2, Loader2 } from 'lucide-react';
import { CLIENT_SERVICES_PAGE, CLIENT_BOOKING_PAGE, CLIENT_SERVICE_DETAILS_PAGE } from '../helper/constants';
import {resolveApiUrl} from "../helper/mehtod.ts";

// Matches your backend response schemas
interface Booking {
  id: number;
  service_title: string;
  scheduled_at: string;
  total_price: string;
  status: string;
}

interface Service {
  id: number;
  title: string;
  description: string;
  category: string;
  price: string;
  duration_minutes: number;
}

export const ClientDashboardPage = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userName, setUserName] = useState('Customer');

  useEffect(() => {
    // 1. Get user name from local storage (saved during login)
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsed = JSON.parse(storedUser);
      setUserName(parsed.full_name.split(' ')[0]); // Get first name
    }

    // 2. Fetch Data
    const token = localStorage.getItem('token');
    const fetchDashboardData = async () => {
      try {
        // Fetch Bookings
        const bookingsRes = await fetch(resolveApiUrl('http://localhost:8000/api/v1/bookings'), {
          headers: { Authorization: `Bearer ${token}` }
        });
        const bookingsData = await bookingsRes.json();

        // Fetch Services (limit to 2 for the "Popular Services" section)
        const servicesRes = await fetch(resolveApiUrl('http://localhost:8000/api/v1/services?page_size=2'));
        const servicesData = await servicesRes.json();

        if (bookingsRes.ok) setBookings(bookingsData.items || []);
        if (servicesRes.ok) setServices(servicesData.items || []);
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // --- Calculate KPIs ---
  const activeBookings = bookings.filter(b => b.status === 'PENDING' || b.status === 'CONFIRMED');

  const nextBooking = activeBookings
      .sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime())[0];

  const completedBookings = bookings.filter(b => b.status === 'COMPLETED');
  const totalSpend = completedBookings.reduce((sum, b) => sum + parseFloat(b.total_price), 0);

  // --- Format Helpers ---
  const formatDate = (isoString: string) => {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatTime = (isoString: string) => {
    const d = new Date(isoString);
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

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

  if (isLoading) {
    return (
        <div className="flex justify-center items-center h-64 text-slate-500">
          <Loader2 className="animate-spin mr-2" /> Loading dashboard...
        </div>
    );
  }

  return (
      <div className="flex flex-col gap-8">
        {/* Welcome Section */}
        <section className="flex flex-col gap-1">
          <h2 className="text-2xl font-bold text-slate-900">Welcome back, {userName}</h2>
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
              <p className="text-2xl font-bold text-slate-900">{activeBookings.length}</p>
              <p className="text-xs text-gray-500">
                {activeBookings.filter(b => b.status === 'CONFIRMED').length} confirmed, {activeBookings.filter(b => b.status === 'PENDING').length} pending
              </p>
            </div>
          </article>

          <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-2 shadow-sm">
            <header className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Next Scheduled Session</h3>
              <Clock size={18} className="text-blue-500" />
            </header>
            <div>
              {nextBooking ? (
                  <>
                    <p className="text-2xl font-bold text-slate-900">{formatDate(nextBooking.scheduled_at)}</p>
                    <p className="text-xs text-gray-500 truncate">
                      {nextBooking.service_title} • {formatTime(nextBooking.scheduled_at)}
                    </p>
                  </>
              ) : (
                  <p className="text-sm text-gray-500 pt-2">No upcoming sessions</p>
              )}
            </div>
          </article>

          <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-2 shadow-sm">
            <header className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Completed Services</h3>
              <CheckCircle2 size={18} className="text-green-600" />
            </header>
            <div>
              <p className="text-2xl font-bold text-slate-900">{completedBookings.length}</p>
              <p className="text-xs text-gray-500">${totalSpend.toFixed(2)} total YTD spend</p>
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
              {bookings.slice(0, 3).map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3.5 font-mono text-sm text-slate-900">BK-{booking.id.toString().padStart(4, '0')}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-900 font-medium">{booking.service_title}</td>
                    <td className="px-4 py-3.5 text-sm text-gray-500">
                      {formatDate(booking.scheduled_at)} • {formatTime(booking.scheduled_at)}
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-900">${parseFloat(booking.total_price).toFixed(2)}</td>
                    <td className="px-4 py-3.5">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full font-mono text-xs ${getStatusColor(booking.status)}`}>
                      {booking.status}
                    </span>
                    </td>
                  </tr>
              ))}
              {bookings.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-sm text-gray-500">
                      No bookings yet. <Link to={CLIENT_SERVICES_PAGE} className="text-blue-700 hover:underline">Book a service</Link> to get started.
                    </td>
                  </tr>
              )}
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
            {services.map((service) => (
                <article key={service.id} className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col justify-between gap-4 shadow-sm">
                  <div className="flex flex-col gap-2">
                    <header className="flex items-start justify-between gap-4">
                      <div>
                        <h4 className="text-lg font-bold text-slate-900">{service.title}</h4>
                        <p className="text-xs text-gray-500 capitalize">{service.category.toLowerCase()} • {service.duration_minutes} mins</p>
                      </div>
                      <span className="text-base font-bold text-blue-700">${parseFloat(service.price).toFixed(2)}</span>
                    </header>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {service.description}
                    </p>
                  </div>
                  <footer className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-green-100 text-green-800 text-xs font-semibold">Available</span>
                    <Link to={CLIENT_SERVICE_DETAILS_PAGE.replace(':id', service.id.toString())} className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline">
                      View Details <span aria-hidden="true">→</span>
                    </Link>
                  </footer>
                </article>
            ))}
            {services.length === 0 && (
                <p className="text-sm text-gray-500">No services available right now.</p>
            )}
          </div>
        </section>
      </div>
  );
};
