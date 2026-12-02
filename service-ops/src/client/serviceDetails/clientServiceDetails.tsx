import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { CLIENT_SERVICES_PAGE, CLIENT_NEW_BOOKING_PAGE } from '../helper/constants';

export const ServiceDetailsPage = () => {
  const navigate = useNavigate();

  // In a real app you'd fetch by useParams().id
  const service = {
    title: 'Cloud Infrastructure Audit',
    category: 'Architecture & Security',
    status: 'Available',
    price: '$240.00',
    duration: '120 mins',
    serviceId: 'SRV-104',
    lastUpdated: 'NOV 2026',
    overview:
      'A structured 2-hour technical review of your production cloud environment. Our lead infrastructure engineer inspects IAM least-privilege boundaries, VPC subnetting, RDS failover readiness, and monthly compute waste.',
    included: [
      'IAM role & policy privilege audit',
      'VPC & security group review',
      'Database backup & failover check',
      'Prioritized remediation PDF report',
    ],
    slots: [
      { date: 'Dec 4, 2026', time: '10:30 AM' },
      { date: 'Dec 5, 2026', time: '02:00 PM' },
    ],
  };

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      {/* Left: Service Details */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        <button
          onClick={() => navigate(CLIENT_SERVICES_PAGE)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-slate-900 w-fit"
        >
          <ArrowLeft size={18} /> Back to Services
        </button>

        <article className="rounded-xl bg-white border border-gray-200 p-8 flex flex-col gap-6 shadow-sm">
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-blue-100 text-blue-900 text-[11px] font-semibold">
                  {service.category}
                </span>
                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-green-100 text-green-800 text-[11px] font-semibold">
                  {service.status}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900">{service.title}</h1>
              <p className="font-mono text-[11px] text-gray-400">
                SERVICE ID: {service.serviceId} • LAST UPDATED {service.lastUpdated}
              </p>
            </div>
            <div className="text-left lg:text-right">
              <p className="text-2xl font-bold text-blue-700">{service.price}</p>
              <p className="text-xs text-gray-500">Flat session rate • {service.duration}</p>
            </div>
          </header>

          <div className="flex flex-col gap-2 pt-4 border-t border-gray-100">
            <h2 className="text-base font-semibold text-slate-900">Overview</h2>
            <p className="text-sm text-gray-600">{service.overview}</p>
          </div>

          <div className="flex flex-col gap-2 pt-4 border-t border-gray-100">
            <h2 className="text-base font-semibold text-slate-900">What is included</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {service.included.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 size={18} className="text-green-600 mt-0.5 shrink-0" />
                  <span className="text-sm text-slate-900">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>
      </div>

      {/* Right: Booking Summary */}
      <aside className="flex flex-col gap-6">
        <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-4 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Schedule this service</h2>

          <div className="flex flex-col gap-2 py-3 border-y border-gray-100">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Duration</span>
              <span className="font-semibold text-slate-900">{service.duration}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Delivery</span>
              <span className="font-semibold text-slate-900">Remote Video Call</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Cancellation</span>
              <span className="font-semibold text-slate-900">Free up to 24h prior</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-slate-700">Next available slots</span>
            <div className="flex flex-col gap-1.5">
              {service.slots.map((slot, i) => (
                <div key={i} className="px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-between">
                  <span className="text-xs text-slate-900">{slot.date}</span>
                  <span className="font-mono text-xs text-blue-700">{slot.time}</span>
                </div>
              ))}
            </div>
          </div>

          <Link
            to={CLIENT_NEW_BOOKING_PAGE}
            className="w-full inline-flex items-center justify-center px-6 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
          >
            Proceed to Booking
          </Link>
        </article>
      </aside>
    </div>
  );
};
