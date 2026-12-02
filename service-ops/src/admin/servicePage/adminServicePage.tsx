import  { useState } from 'react';
import { Search } from 'lucide-react';

export const AdminServicePage = () => {
  const [editingId, setEditingId] = useState<string | null>('SRV-104');

  const services = [
    {
      id: 'SRV-104',
      name: 'Cloud Infrastructure Audit',
      category: 'Architecture & Security',
      duration: '120 mins',
      price: '$240.00',
      active: true,
    },
    {
      id: 'SRV-105',
      name: 'API Security Penetration Test',
      category: 'Security',
      duration: '180 mins',
      price: '$420.00',
      active: true,
    },
    {
      id: 'SRV-106',
      name: 'PostgreSQL Query Optimization',
      category: 'Database',
      duration: '90 mins',
      price: '$180.00',
      active: true,
    },
    {
      id: 'SRV-109',
      name: 'Docker & Kubernetes Migration',
      category: 'Infrastructure',
      duration: '240 mins',
      price: '$560.00',
      active: false,
    },
  ];

  const editing = services.find((s) => s.id === editingId);

  return (
    <div className="flex flex-col gap-6">
      {/* Table */}
      <div className="w-full rounded-xl bg-white border border-gray-200 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-4">
          <div className="relative w-full sm:w-72">
            <Search size={18} className="text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              placeholder="Search services..."
              className="w-full rounded-lg border border-gray-300 bg-gray-50 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
            />
          </div>
          <select className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:outline-none">
            <option>All Services (6)</option>
            <option>Active Only (5)</option>
            <option>Inactive Only (1)</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500">ID</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500">Service Name</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500">Category</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500">Duration</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500">Price</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500">Availability</th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {services.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3.5 font-mono text-sm text-slate-900 tabular-nums">{s.id}</td>
                  <td className={`px-4 py-3.5 text-sm ${s.active ? 'text-slate-900 font-medium' : 'text-gray-500'}`}>
                    {s.name}
                  </td>
                  <td className="px-4 py-3.5 text-sm text-gray-500">{s.category}</td>
                  <td className="px-4 py-3.5 text-sm text-gray-500 tabular-nums">{s.duration}</td>
                  <td className={`px-4 py-3.5 text-sm tabular-nums ${s.active ? 'text-slate-900' : 'text-gray-500'}`}>{s.price}</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                        s.active ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      {s.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right space-x-2">
                    <button
                      onClick={() => setEditingId(s.id)}
                      className="px-2.5 py-1 rounded border border-gray-300 text-xs font-semibold text-slate-900 hover:bg-gray-100"
                    >
                      Edit
                    </button>
                    {s.active ? (
                      <button className="px-2.5 py-1 rounded bg-red-100 text-red-800 text-xs font-semibold hover:bg-red-600 hover:text-white">
                        Deactivate
                      </button>
                    ) : (
                      <button className="px-2.5 py-1 rounded bg-green-100 text-green-800 text-xs font-semibold hover:bg-green-700 hover:text-white">
                        Activate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inline Editor */}
      {editing && (
        <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-4 shadow-sm">
          <header className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h2 className="text-lg font-bold text-slate-900">Edit Service: {editing.name}</h2>
            <span className="font-mono text-xs text-gray-400">{editing.id}</span>
          </header>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-slate-700">Service title</span>
              <input
                type="text"
                defaultValue={editing.name}
                className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-slate-700">Price (USD)</span>
              <input
                type="number"
                step="0.01"
                defaultValue={editing.price.replace('$', '')}
                className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-slate-700">Duration (minutes)</span>
              <input
                type="number"
                defaultValue={editing.duration.replace(' mins', '')}
                className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </label>
            <div className="md:col-span-3 flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-sm font-semibold text-slate-900 hover:bg-gray-50"
              >
                Discard
              </button>
              <button
                type="submit"
                className="px-6 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
              >
                Save Service Changes
              </button>
            </div>
          </form>
        </article>
      )}
    </div>
  );
};
