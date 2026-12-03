import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { CLIENT_SERVICE_DETAILS_PAGE, CLIENT_BOOKING_PAGE } from '../helper/constants';
import {resolveApiUrl} from "../helper/mehtod.ts";

interface Service {
  id: number;
  title: string;
  price: string;
  duration_minutes: number;
}

export const ClientNewBookingPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const serviceId = searchParams.get('serviceId');

  // State
  const [service, setService] = useState<Service | null>(null);
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('09:00'); // 24hr format for backend
  const [notes, setNotes] = useState('');

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch the service details to know the price/duration
  useEffect(() => {
    const fetchService = async () => {
      if (!serviceId) {
        setError("No service selected.");
        setIsLoading(false);
        return;
      }
      try {
        const res = await fetch(resolveApiUrl(`http://localhost:8000/api/v1/services/${serviceId}`));
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || 'Failed to load service');
        setService(data);

        // Set default date to tomorrow (backend requires minimum lead time)
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        setDate(tomorrow.toISOString().split('T')[0]);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchService();
  }, [serviceId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!service || !date || !timeSlot) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');

      // Convert local date + time to strict UTC ISO string
      // e.g. "2026-12-04" + "T" + "10:30:00" -> new Date() -> toISOString()
      const localDateTime = new Date(`${date}T${timeSlot}:00`);
      const utcScheduledAt = localDateTime.toISOString();

      const response = await fetch(resolveApiUrl('http://localhost:8000/api/v1/bookings'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          service_id: service.id,
          scheduled_at: utcScheduledAt,
          notes: notes
        })
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle 409 Conflict (slot unavailable) or other errors
        throw new Error(data.detail || 'Failed to create booking');
      }

      // Success! Redirect to My Bookings
      navigate(CLIENT_BOOKING_PAGE);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
        <div className="flex justify-center items-center py-24 text-slate-500">
          <Loader2 className="animate-spin mr-2" /> Loading booking form...
        </div>
    );
  }

  if (!service) {
    return (
        <div className="text-center py-24">
          <p className="text-red-600 font-semibold mb-4">{error || 'Service not found'}</p>
          <button onClick={() => navigate(-1)} className="text-blue-700 hover:underline">
            Go back
          </button>
        </div>
    );
  }

  // Format date and time for the right-hand summary
  const displayDate = date ? new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
  const displayTime = new Date(`${date}T${timeSlot}:00`).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  // Calculate end time (duration is in minutes)
  const endTime = new Date(new Date(`${date}T${timeSlot}:00`).getTime() + service.duration_minutes * 60000)
      .toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return (
      <div className="max-w-5xl w-full mx-auto flex flex-col gap-6">
        <Link
            to={CLIENT_SERVICE_DETAILS_PAGE.replace(':id', String(service.id))}
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-slate-900 w-fit"
        >
          <ArrowLeft size={18} /> Back to Service Details
        </Link>

        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-slate-900">Schedule your booking</h1>
          <p className="text-sm text-gray-500">
            Choose a date, select an available time slot, and provide any environment context for your session.
          </p>
        </div>

        {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg">
              {error}
            </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left: Date/Time/Details */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-6 shadow-sm">

              {/* Service Selector (Read Only for now) */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-slate-700">Selected service</span>
                <div className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-slate-900">
                  {service.title} — ${parseFloat(service.price).toFixed(2)} ({service.duration_minutes} mins)
                </div>
              </label>

              {/* Date & Timezone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-slate-700">Preferred date</span>
                  <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  />
                  <span className="text-xs text-gray-500">Weekdays, 9:00 AM – 6:00 PM</span>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-slate-700">Timezone</span>
                  <input
                      type="text"
                      value={Intl.DateTimeFormat().resolvedOptions().timeZone}
                      readOnly
                      className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-500"
                  />
                </label>
              </div>

              {/* Time Slots */}
              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-slate-700">Available time slots</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { label: '09:00 AM', value: '09:00' },
                    { label: '10:30 AM', value: '10:30' },
                    { label: '02:00 PM', value: '14:00' },
                    { label: '04:30 PM', value: '16:30' }
                  ].map((t) => (
                      <button
                          key={t.value}
                          type="button"
                          onClick={() => setTimeSlot(t.value)}
                          className={`px-3 py-2.5 rounded-lg font-mono text-xs transition-colors ${
                              timeSlot === t.value
                                  ? 'border-2 border-blue-700 bg-blue-50 text-blue-900 font-semibold'
                                  : 'border border-gray-300 bg-white text-slate-900 hover:border-blue-500'
                          }`}
                      >
                        {t.label}
                      </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-slate-700">Booking details & scope notes</span>
                <textarea
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Provide any environment context or specific requirements..."
                    className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                />
                <span className="text-xs text-gray-500">Visible to the assigned engineer prior to the session.</span>
              </label>
            </article>
          </div>

          {/* Right: Summary */}
          <aside className="flex flex-col gap-6">
            <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-4 shadow-sm sticky top-6">
              <h2 className="text-lg font-bold text-slate-900">Booking Summary</h2>

              <div className="flex flex-col gap-2 py-3 border-y border-gray-100">
                <div className="flex items-start justify-between gap-2 text-sm">
                  <span className="text-gray-500">Service</span>
                  <span className="font-semibold text-slate-900 text-right">{service.title}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-gray-500">Date</span>
                  <span className="font-semibold text-slate-900">{displayDate}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-gray-500">Time</span>
                  <span className="font-mono text-slate-900">{displayTime} – {endTime}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-gray-500">Initial status</span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800 font-mono text-xs">PENDING</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-base font-semibold text-slate-900">Total</span>
                <span className="text-xl font-bold text-blue-700">${parseFloat(service.price).toFixed(2)}</span>
              </div>

              <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center px-6 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-70 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmitting ? 'Confirming...' : 'Confirm Booking'}
              </button>

              <p className="text-xs text-gray-500 text-center">
                You can cancel eligible PENDING or CONFIRMED bookings from My Bookings.
              </p>
            </article>
          </aside>
        </form>
      </div>
  );
};
