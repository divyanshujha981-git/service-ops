import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { CLIENT_SERVICE_DETAILS_PAGE, CLIENT_BOOKING_PAGE } from '../helper/constants';

export const NewBookingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="max-w-5xl w-full mx-auto flex flex-col gap-6">
      <Link
        to={CLIENT_SERVICE_DETAILS_PAGE.replace(':id', '1')}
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

      <form
        onSubmit={(e) => {
          e.preventDefault();
          navigate(CLIENT_BOOKING_PAGE);
        }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start"
      >
        {/* Left: Date/Time/Details */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-6 shadow-sm">
            {/* Service Selector */}
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-slate-700">Selected service</span>
              <select className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:outline-none">
                <option>Cloud Infrastructure Audit — $240.00 (120 mins)</option>
                <option>API Security Penetration Test — $420.00 (180 mins)</option>
                <option>PostgreSQL Query Optimization — $180.00 (90 mins)</option>
                <option>CI/CD Pipeline Setup — $310.00 (150 mins)</option>
              </select>
            </label>

            {/* Date & Timezone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-slate-700">Preferred date</span>
                <input
                  type="date"
                  defaultValue="2026-12-04"
                  className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                />
                <span className="text-xs text-gray-500">Weekdays, 9:00 AM – 6:00 PM IST</span>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-slate-700">Timezone</span>
                <input
                  type="text"
                  defaultValue="Asia/Kolkata (UTC+05:30)"
                  readOnly
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-500"
                />
              </label>
            </div>

            {/* Time Slots */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-slate-700">Available time slots</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['09:00 AM', '10:30 AM', '02:00 PM', '04:30 PM'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`px-3 py-2.5 rounded-lg font-mono text-xs transition-colors ${
                      t === '10:30 AM'
                        ? 'border-2 border-blue-700 bg-blue-50 text-blue-900 font-semibold'
                        : 'border border-gray-300 bg-white text-slate-900 hover:border-blue-500'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-slate-700">Booking details & scope notes</span>
              <textarea
                rows={4}
                defaultValue="Primary production workload runs on AWS ap-south-1 (EKS + RDS PostgreSQL 16). Looking to validate IAM role boundaries and NAT Gateway egress costs."
                className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
              <span className="text-xs text-gray-500">Visible to the assigned engineer prior to the session.</span>
            </label>
          </article>
        </div>

        {/* Right: Summary */}
        <aside className="flex flex-col gap-6">
          <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-4 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Booking Summary</h2>

            <div className="flex flex-col gap-2 py-3 border-y border-gray-100">
              <div className="flex items-start justify-between gap-2 text-sm">
                <span className="text-gray-500">Service</span>
                <span className="font-semibold text-slate-900 text-right">Cloud Infrastructure Audit</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="text-gray-500">Date</span>
                <span className="font-semibold text-slate-900">Dec 4, 2026</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="text-gray-500">Time</span>
                <span className="font-mono text-slate-900">10:30 AM – 12:30 PM</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="text-gray-500">Initial status</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800 font-mono text-xs">PENDING</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-base font-semibold text-slate-900">Total</span>
              <span className="text-xl font-bold text-blue-700">$240.00</span>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center px-6 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
            >
              Confirm Booking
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
