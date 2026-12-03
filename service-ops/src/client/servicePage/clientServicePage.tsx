import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Loader2 } from 'lucide-react';
import { CLIENT_SERVICE_DETAILS_PAGE } from '../helper/constants';
import {resolveApiUrl} from "../helper/mehtod.ts";

interface Service {
  id: number;
  title: string;
  description: string;
  category: string;
  price: string;
  duration_minutes: number;
}

export const ClientServicePage = () => {
  // State for API data
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // State for filters
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('created_at');

  // Available categories based on your backend ServiceCategory enum
  const filters = [
    { label: 'All', value: 'ALL' },
    { label: 'Maintenance', value: 'MAINTENANCE' },
    { label: 'Consultation', value: 'CONSULTATION' },
    { label: 'Repair', value: 'REPAIR' },
    { label: 'Installation', value: 'INSTALLATION' },
    { label: 'Other', value: 'OTHER' },
  ];

  // Fetch data whenever search, filter, or sort changes
  useEffect(() => {
    const fetchServices = async () => {
      setIsLoading(true);
      try {
        // Build query string based on state
        const params = new URLSearchParams();
        if (searchQuery) params.append('search', searchQuery);
        if (activeFilter !== 'ALL') params.append('category', activeFilter);

        // Handle sorting
        if (sortBy === 'price_asc') {
          params.append('sort_by', 'price');
          params.append('sort_order', 'asc');
        } else if (sortBy === 'title') {
          params.append('sort_by', 'title');
          params.append('sort_order', 'asc');
        } else {
          params.append('sort_by', 'created_at');
          params.append('sort_order', 'desc');
        }

        // Only show active services
        params.append('is_active', 'true');

        const response = await fetch(resolveApiUrl(`http://localhost:8000/api/v1/services?${params.toString()}`));
        const data = await response.json();

        if (response.ok) {
          setServices(data.items);
        }
      } catch (err) {
        console.error("Failed to fetch services", err);
      } finally {
        setIsLoading(false);
      }
    };

    // Debounce the search slightly to prevent spamming the API
    const timeoutId = setTimeout(() => {
      fetchServices();
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, activeFilter, sortBy]);

  return (
      <div className="flex flex-col gap-6">
        {/* Search & Filter Bar */}
        <section className="rounded-xl bg-white border border-gray-200 p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 shadow-sm">
          <div className="relative flex-1 max-w-md">
            <Search size={18} className="text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search services by name or capability..."
                className="w-full rounded-lg border border-gray-300 bg-gray-50 pl-10 pr-3.5 py-2 text-sm text-slate-900 placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {filters.map((filter) => (
                <button
                    key={filter.value}
                    onClick={() => setActiveFilter(filter.value)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                        activeFilter === filter.value
                            ? 'bg-slate-900 text-white'
                            : 'bg-gray-100 border border-gray-200 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  {filter.label}
                </button>
            ))}
            <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="created_at">Sort: Recommended</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="title">Alphabetical</option>
            </select>
          </div>
        </section>

        {/* Service Cards Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {isLoading ? (
              <div className="col-span-full flex justify-center py-12 text-slate-500">
                <Loader2 className="animate-spin mr-2" /> Loading services...
              </div>
          ) : services.length > 0 ? (
              services.map((service) => (
                  <article key={service.id} className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col justify-between gap-4 shadow-sm">
                    <div className="flex flex-col gap-2">
                      <header className="flex items-start justify-between gap-4">
                        <div>
                          <h2 className="text-lg font-bold text-slate-900">{service.title}</h2>
                          <p className="text-xs text-gray-500 capitalize">
                            {service.category.toLowerCase()} • {service.duration_minutes} mins
                          </p>
                        </div>
                        <span className="text-base font-bold text-blue-700 shrink-0">
                    ${parseFloat(service.price).toFixed(2)}
                  </span>
                      </header>
                      <p className="text-sm text-gray-600 line-clamp-3">{service.description}</p>
                    </div>
                    <footer className="flex items-center justify-between pt-3 border-t border-gray-100">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-green-100 text-green-800 text-xs font-semibold">Available</span>
                      <Link
                          to={CLIENT_SERVICE_DETAILS_PAGE.replace(':id', String(service.id))}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
                      >
                        View Details <span aria-hidden="true">→</span>
                      </Link>
                    </footer>
                  </article>
              ))
          ) : (
              <div className="col-span-full text-center py-12 text-gray-500">
                No services found matching your criteria.
              </div>
          )}
        </section>
      </div>
  );
};
