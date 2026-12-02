import  { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { CLIENT_SERVICE_DETAILS_PAGE } from '../helper/constants';

export const BrowseServicesPage = () => {
  const [activeFilter, setActiveFilter] = useState('All');

  const filters = ['All', 'Security', 'Database', 'DevOps'];

  const services = [
    {
      id: 1,
      title: 'Cloud Infrastructure Audit',
      category: 'Architecture & Security',
      duration: '120 mins',
      price: '$240.00',
      description: 'Comprehensive review of AWS/GCP IAM policies, VPC topology, and cost optimization opportunities.',
    },
    {
      id: 2,
      title: 'API Security Penetration Test',
      category: 'Security',
      duration: '180 mins',
      price: '$420.00',
      description: 'OWASP API Top 10 assessment covering JWT validation, RBAC enforcement, and rate-limiting resilience.',
    },
    {
      id: 3,
      title: 'PostgreSQL Query Optimization',
      category: 'Database',
      duration: '90 mins',
      price: '$180.00',
      description: 'EXPLAIN ANALYZE profiling, composite index strategy, and SQLAlchemy N+1 query elimination.',
    },
    {
      id: 4,
      title: 'CI/CD Pipeline Setup',
      category: 'DevOps',
      duration: '150 mins',
      price: '$310.00',
      description: 'Automated Docker build, Pytest suite execution, and zero-downtime deployment workflow configuration.',
    },
    {
      id: 5,
      title: 'Next.js Performance Review',
      category: 'Frontend',
      duration: '60 mins',
      price: '$145.00',
      description: 'Core Web Vitals audit, bundle splitting, and React Server Component hydration tuning.',
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Search & Filter Bar */}
      <section className="rounded-xl bg-white border border-gray-200 p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            placeholder="Search services by name or capability..."
            className="w-full rounded-lg border border-gray-300 bg-gray-50 pl-10 pr-3.5 py-2 text-sm text-slate-900 placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                activeFilter === filter
                  ? 'bg-slate-900 text-white'
                  : 'bg-gray-100 border border-gray-200 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {filter} {filter === 'All' && '(5)'}
            </button>
          ))}
          <select className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:outline-none">
            <option>Sort: Recommended</option>
            <option>Price: Low to High</option>
            <option>Duration: Shortest</option>
          </select>
        </div>
      </section>

      {/* Service Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {services.map((service) => (
          <article key={service.id} className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col justify-between gap-4 shadow-sm">
            <div className="flex flex-col gap-2">
              <header className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{service.title}</h2>
                  <p className="text-xs text-gray-500">{service.category} • {service.duration}</p>
                </div>
                <span className="text-base font-bold text-blue-700 shrink-0">{service.price}</span>
              </header>
              <p className="text-sm text-gray-600">{service.description}</p>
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
        ))}
      </section>
    </div>
  );
};
