import { useState, useEffect } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { STORAGE_KEYS } from '../../client/helper/constants';
import {resolveApiUrl} from "../../client/helper/mehtod.ts";

interface Service {
  id: number;
  title: string;
  category: string;
  duration_minutes: number;
  price: string;
  is_active: boolean;
  description: string;
}

export const AdminServicePage = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Editor state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ title: '', price: '', duration_minutes: '' });
  const [isSaving, setIsSaving] = useState(false);

  const fetchServices = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(resolveApiUrl('http://localhost:8000/api/v1/services?page_size=100'));
      const data = await res.json();
      if (res.ok) setServices(data.items || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const startEditing = (s: Service) => {
    setEditingId(s.id);
    setEditForm({
      title: s.title,
      price: s.price,
      duration_minutes: s.duration_minutes.toString(),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    setIsSaving(true);

    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    try {
      const res = await fetch(resolveApiUrl(`http://localhost:8000/api/v1/services/${editingId}`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: editForm.title,
          price: parseFloat(editForm.price),
          duration_minutes: parseInt(editForm.duration_minutes),
        })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || 'Failed to update service');
      }

      setEditingId(null);
      await fetchServices();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const toggleActive = async (s: Service) => {
    if (s.is_active) {
      // Deleting a service with bookings deactivates it in the backend
      if (!window.confirm("Deactivate this service? It will no longer be visible to customers.")) return;

      const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
      const res = await fetch(resolveApiUrl(`http://localhost:8000/api/v1/services/${s.id}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) alert("Failed to deactivate");
    } else {
      // Reactivate via PATCH
      const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
      const res = await fetch(resolveApiUrl(`http://localhost:8000/api/v1/services/${s.id}`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ is_active: true })
      });
      if (!res.ok) alert("Failed to reactivate");
    }
    await fetchServices();
  };

  const displayedServices = services.filter(s =>
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.category.toLowerCase().includes(search.toLowerCase())
  );

  const editingService = services.find(s => s.id === editingId);

  return (
      <div className="flex flex-col gap-6">
        {/* Table */}
        <div className="w-full rounded-xl bg-white border border-gray-200 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-4">
            <div className="relative w-full sm:w-72">
              <Search size={18} className="text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search services..."
                  className="w-full rounded-lg border border-gray-300 bg-gray-50 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
              />
            </div>
            <span className="text-xs text-gray-500">Showing {displayedServices.length} services</span>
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
              {isLoading ? (
                  <tr><td colSpan={7} className="text-center py-8 text-gray-500"><Loader2 className="animate-spin inline mr-2"/> Loading...</td></tr>
              ) : displayedServices.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3.5 font-mono text-sm text-slate-900 tabular-nums">SRV-{s.id}</td>
                    <td className={`px-4 py-3.5 text-sm ${s.is_active ? 'text-slate-900 font-medium' : 'text-gray-500'}`}>
                      {s.title}
                    </td>
                    <td className="px-4 py-3.5 text-sm text-gray-500 capitalize">{s.category.toLowerCase()}</td>
                    <td className="px-4 py-3.5 text-sm text-gray-500 tabular-nums">{s.duration_minutes} mins</td>
                    <td className={`px-4 py-3.5 text-sm tabular-nums ${s.is_active ? 'text-slate-900' : 'text-gray-500'}`}>${parseFloat(s.price).toFixed(2)}</td>
                    <td className="px-4 py-3.5">
                    <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                            s.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-700'
                        }`}
                    >
                      {s.is_active ? 'Active' : 'Inactive'}
                    </span>
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-2">
                      <button
                          onClick={() => startEditing(s)}
                          className="px-2.5 py-1 rounded border border-gray-300 text-xs font-semibold text-slate-900 hover:bg-gray-100"
                      >
                        Edit
                      </button>
                      <button
                          onClick={() => toggleActive(s)}
                          className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                              s.is_active
                                  ? 'bg-red-100 text-red-800 hover:bg-red-600 hover:text-white'
                                  : 'bg-green-100 text-green-800 hover:bg-green-700 hover:text-white'
                          }`}
                      >
                        {s.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
              ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Inline Editor */}
        {editingService && (
            <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-4 shadow-sm">
              <header className="flex items-center justify-between border-b border-gray-100 pb-3">
                <h2 className="text-lg font-bold text-slate-900">Edit Service: {editingService.title}</h2>
                <span className="font-mono text-xs text-gray-400">SRV-{editingService.id}</span>
              </header>

              <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-slate-700">Service title</span>
                  <input
                      type="text"
                      value={editForm.title}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                      required
                      className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-slate-700">Price (USD)</span>
                  <input
                      type="number"
                      step="0.01"
                      value={editForm.price}
                      onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                      required
                      className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-slate-700">Duration (minutes)</span>
                  <input
                      type="number"
                      value={editForm.duration_minutes}
                      onChange={(e) => setEditForm({ ...editForm, duration_minutes: e.target.value })}
                      required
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
                      disabled={isSaving}
                      className="px-6 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-70"
                  >
                    {isSaving ? 'Saving...' : 'Save Service Changes'}
                  </button>
                </div>
              </form>
            </article>
        )}
      </div>
  );
};
