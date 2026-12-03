import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { CLIENT_SERVICES_PAGE, CLIENT_NEW_BOOKING_PAGE } from '../helper/constants';
import {resolveApiUrl} from "../helper/mehtod.ts";

interface Service {
  id: number;
  title: string;
  description: string;
  category: string;
  price: string;
  duration_minutes: number;
  created_at: string;
}

export const ClientServiceDetailsPage = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // Get the service ID from the URL path

  const [service, setService] = useState<Service | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchService = async () => {
      try {
        const response = await fetch(resolveApiUrl(`http://localhost:8000/api/v1/services/${id}`));
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.detail || 'Service not found');
        }

        setService(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) fetchService();
  }, [id]);

  if (isLoading) {
    return (
        <div className="flex justify-center items-center py-24 text-slate-500">
          <Loader2 className="animate-spin mr-2" /> Loading service details...
        </div>
    );
  }

  if (error || !service) {
    return (
        <div className="text-center py-24">
          <p className="text-red-600 font-semibold mb-4">{error || 'Service not found'}</p>
          <button onClick={() => navigate(CLIENT_SERVICES_PAGE)} className="text-blue-700 hover:underline">
            Return to catalog
          </button>
        </div>
    );
  }

  // Formatting the date for the "Last Updated" field
  const lastUpdated = new Date(service.created_at).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric'
  }).toUpperCase();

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
                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-blue-100 text-blue-900 text-[11px] font-semibold capitalize">
                  {service.category.toLowerCase()}
                </span>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-green-100 text-green-800 text-[11px] font-semibold">
                  Available
                </span>
                </div>
                <h1 className="text-2xl font-bold text-slate-900">{service.title}</h1>
                <p className="font-mono text-[11px] text-gray-400">
                  SERVICE ID: SRV-{service.id} • LAST UPDATED {lastUpdated}
                </p>
              </div>
              <div className="text-left lg:text-right">
                <p className="text-2xl font-bold text-blue-700">${parseFloat(service.price).toFixed(2)}</p>
                <p className="text-xs text-gray-500">Flat session rate • {service.duration_minutes} mins</p>
              </div>
            </header>

            <div className="flex flex-col gap-2 pt-4 border-t border-gray-100">
              <h2 className="text-base font-semibold text-slate-900">Overview</h2>
              <p className="text-sm text-gray-600 whitespace-pre-wrap">{service.description}</p>
            </div>

            <div className="flex flex-col gap-2 pt-4 border-t border-gray-100">
              <h2 className="text-base font-semibold text-slate-900">What is included</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Note: Since your DB doesn't have a separate "included" list,
                  we show generic inclusions based on the category.
                  In a real app, you would add a JSON field to the Service model. */}
                {[
                  'Comprehensive technical review',
                  'Detailed diagnostic report',
                  'Actionable remediation steps',
                  'Expert Q&A session'
                ].map((item, i) => (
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
          <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-4 shadow-sm sticky top-6">
            <h2 className="text-lg font-bold text-slate-900">Schedule this service</h2>

            <div className="flex flex-col gap-2 py-3 border-y border-gray-100">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Duration</span>
                <span className="font-semibold text-slate-900">{service.duration_minutes} mins</span>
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

            {/* We removed the static "slots" because real availability depends on overlapping bookings
              which should be fetched from the backend in a real scheduler. */}
            <div className="p-3 bg-blue-50 text-blue-800 rounded-lg text-xs">
              You will select your specific date and time on the next step.
            </div>

            <Link
                to={`${CLIENT_NEW_BOOKING_PAGE}?serviceId=${service.id}`}
                className="w-full inline-flex items-center justify-center px-6 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
            >
              Proceed to Booking
            </Link>
          </article>
        </aside>
      </div>
  );
};
