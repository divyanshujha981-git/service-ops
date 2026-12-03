import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, EyeOff } from 'lucide-react';
import { ADMIN_SERVICES_PAGE } from '../helper/constants';
import { STORAGE_KEYS } from '../../client/helper/constants';
import {resolveApiUrl} from "../../client/helper/mehtod.ts";

// These MUST match the `ServiceCategory` enum in your backend constants.py
const CATEGORIES = [
    { label: 'Maintenance', value: 'MAINTENANCE' },
    { label: 'Consultation', value: 'CONSULTATION' },
    { label: 'Repair', value: 'REPAIR' },
    { label: 'Installation', value: 'INSTALLATION' },
    { label: 'Other', value: 'OTHER' },
];

export const AdminAddServicePage = () => {
    const navigate = useNavigate();

    // ── Form state ─────────────────────────────────────────────
    const [title, setTitle] = useState('K8s Cluster Hardening');
    const [category, setCategory] = useState('MAINTENANCE');
    const [price, setPrice] = useState('350.00');
    const [duration, setDuration] = useState('150');
    const [isActive, setIsActive] = useState(true);
    const [description, setDescription] = useState(
        'Hands-on security review of EKS/GKE node pools, RBAC policies, Pod Security Standards, and network ingress rules with actionable remediation steps.'
    );

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
        if (!token) {
            navigate('/admin/login');
            return;
        }

        try {
            const response = await fetch(resolveApiUrl('http://localhost:8000/api/v1/services'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    title: title.trim(),
                    description: description.trim(),
                    category: category,
                    price: parseFloat(price),
                    duration_minutes: parseInt(duration),
                    is_active: isActive
                })
            });

            const data = await response.json();

            if (!response.ok) {
                // Handle Pydantic validation arrays or string errors
                const errorMsg = Array.isArray(data.detail)
                    ? data.detail[0].msg
                    : (data.detail || 'Failed to create service');
                throw new Error(errorMsg);
            }

            // Success! Redirect back to services list
            navigate(ADMIN_SERVICES_PAGE);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-5xl w-full mx-auto flex flex-col gap-6">
            <Link
                to={ADMIN_SERVICES_PAGE}
                className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-slate-900 w-fit"
            >
                <ArrowLeft size={18} /> Back to Service Management
            </Link>

            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-bold text-slate-900">Add new service</h1>
                <p className="text-sm text-gray-500">
                    Define service details, pricing, duration, and availability for the customer catalog.
                </p>
            </div>

            {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg">
                    {error}
                </div>
            )}

            <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start"
            >
                {/* ── Left 2 columns: form ─────────────────── */}
                <div className="lg:col-span-2 flex flex-col gap-6">
                    <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-6 shadow-sm">

                        {/* Name + Category */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <label className="flex flex-col gap-1.5">
                                <span className="text-xs font-semibold text-slate-700">Service name</span>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g. Cloud Infrastructure Audit"
                                    required
                                    className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                                />
                            </label>

                            <label className="flex flex-col gap-1.5">
                                <span className="text-xs font-semibold text-slate-700">Category</span>
                                <select
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                                >
                                    {CATEGORIES.map((c) => (
                                        <option key={c.value} value={c.value}>{c.label}</option>
                                    ))}
                                </select>
                            </label>
                        </div>

                        {/* Price + Duration */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <label className="flex flex-col gap-1.5">
                                <span className="text-xs font-semibold text-slate-700">Price (USD)</span>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={price}
                                    onChange={(e) => setPrice(e.target.value)}
                                    required
                                    className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                                />
                                <span className="text-xs text-gray-500">Flat rate charged per booking</span>
                            </label>

                            <label className="flex flex-col gap-1.5">
                                <span className="text-xs font-semibold text-slate-700">Duration (minutes)</span>
                                <input
                                    type="number"
                                    step="15"
                                    min="15"
                                    value={duration}
                                    onChange={(e) => setDuration(e.target.value)}
                                    required
                                    className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                                />
                                <span className="text-xs text-gray-500">Used to calculate booking slot length</span>
                            </label>
                        </div>

                        {/* Availability Toggle */}
                        <div className="flex flex-col gap-2">
                            <span className="text-xs font-semibold text-slate-700">Initial availability</span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={() => setIsActive(true)}
                                    className={`px-4 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                                        isActive
                                            ? 'border-2 border-blue-700 bg-blue-50 text-blue-900'
                                            : 'border border-gray-300 bg-white text-gray-600 hover:bg-gray-50'
                                    }`}
                                >
                                    <CheckCircle2 size={18} />
                                    Active (Visible to Customers)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIsActive(false)}
                                    className={`px-4 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                                        !isActive
                                            ? 'border-2 border-blue-700 bg-blue-50 text-blue-900'
                                            : 'border border-gray-300 bg-white text-gray-600 hover:bg-gray-50'
                                    }`}
                                >
                                    <EyeOff size={18} />
                                    Inactive (Hidden Draft)
                                </button>
                            </div>
                        </div>

                        {/* Description */}
                        <label className="flex flex-col gap-1.5 pt-2 border-t border-gray-100">
                            <span className="text-xs font-semibold text-slate-700">Service description</span>
                            <textarea
                                rows={5}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Describe the technical scope, prerequisites, and expected outcomes..."
                                required
                                className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                            />
                        </label>
                    </article>
                </div>

                {/* ── Right column: preview + actions ─────────── */}
                <aside className="flex flex-col gap-6">
                    <article className="rounded-xl bg-white border border-gray-200 p-6 flex flex-col gap-4 shadow-sm sticky top-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-slate-900">Catalog Preview</h2>
                        </div>

                        {/* Live preview card */}
                        <div className="rounded-lg bg-gray-50 border border-gray-200 p-4 flex flex-col gap-2">
                            <div className="flex flex-col gap-1">
                                <p className="text-base font-bold text-slate-900">
                                    {title || 'Untitled Service'}
                                </p>
                                <div className="flex items-center justify-between gap-2">
                                    <p className="text-xs text-gray-500 capitalize">
                                        {CATEGORIES.find(c => c.value === category)?.label} • {duration || '0'} mins
                                    </p>
                                    <span className="text-base font-bold text-blue-700 tabular-nums shrink-0">
                                        ${Number(price || 0).toFixed(2)}
                                    </span>
                                </div>
                            </div>

                            <p className="text-xs text-gray-500 line-clamp-3">
                                {description || 'No description provided yet.'}
                            </p>

                            <div className="pt-1 flex items-center justify-between gap-2">
                                <span
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                        isActive ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-700'
                                    }`}
                                >
                                    {isActive ? 'Available' : 'Inactive'}
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-col gap-2 pt-3 border-t border-gray-100">
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full inline-flex items-center justify-center px-6 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-70 disabled:cursor-not-allowed transition-colors"
                            >
                                {isSubmitting ? 'Publishing...' : 'Publish Service'}
                            </button>
                            <Link
                                to={ADMIN_SERVICES_PAGE}
                                className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg border border-gray-300 bg-white text-slate-900 text-sm font-semibold hover:bg-gray-50 transition-colors"
                            >
                                Cancel
                            </Link>
                        </div>
                    </article>
                </aside>
            </form>
        </div>
    );
};
