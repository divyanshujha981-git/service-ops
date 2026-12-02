import React from 'react';
import { Link } from 'react-router-dom';
import { Layers, Mail, Lock, LockKeyhole, User } from 'lucide-react';
import { ADMIN_LOGIN_PAGE } from '../helper/constants';
import {CLIENT_REGISTER_PAGE} from "../../client/helper/constants.ts";

export const AdminRegisterPage: React.FC = () => {
    return (
        <div className="min-h-screen flex flex-col justify-between bg-slate-50 px-4 py-8">
            <header className="w-full max-w-5xl mx-auto flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded bg-slate-900 text-white flex items-center justify-center">
                        <Layers size={20} />
                    </div>
                    <div>
                        <span className="font-bold text-sm text-slate-900 block leading-none">Fourteen Zones</span>
                        <span className="text-xs text-gray-500">ServiceOps Admin</span>
                    </div>
                </div>
                <Link to={ADMIN_LOGIN_PAGE} className="text-sm font-semibold text-blue-700 hover:underline">
                    Sign in instead
                </Link>
            </header>

            <main className="w-full max-w-md mx-auto my-auto py-8">
                <article className="rounded-xl bg-white border border-gray-200 shadow-sm p-8 flex flex-col gap-6">
                    <header className="flex flex-col gap-1.5">
                        <h1 className="text-2xl font-bold text-slate-900">Create admin account</h1>
                        <p className="text-sm text-gray-500">
                            Register as an administrator to manage operations and service delivery.
                        </p>
                    </header>

                    <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
                        <label className="flex flex-col gap-1.5">
                            <span className="text-xs font-semibold text-slate-700">Full name</span>
                            <input
                                type="text"
                                placeholder="e.g. Admin User"
                                required
                                className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-colors"
                            />
                        </label>

                        <label className="flex flex-col gap-1.5">
                            <span className="text-xs font-semibold text-slate-700">Admin email</span>
                            <div className="relative flex items-center">
                                <Mail size={18} className="text-gray-400 absolute left-3.5 pointer-events-none" />
                                <input
                                    type="email"
                                    placeholder="admin@acme-ops.io"
                                    inputMode="email"
                                    required
                                    className="w-full rounded-lg border border-gray-300 bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-colors"
                                />
                            </div>
                        </label>

                        <label className="flex flex-col gap-1.5">
                            <span className="text-xs font-semibold text-slate-700">Password</span>
                            <div className="relative flex items-center">
                                <Lock size={18} className="text-gray-400 absolute left-3.5 pointer-events-none" />
                                <input
                                    type="password"
                                    placeholder="Minimum 8 characters"
                                    autoComplete="new-password"
                                    required
                                    className="w-full rounded-lg border border-gray-300 bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-colors"
                                />
                            </div>
                            <span className="text-xs text-gray-500">
                Must include at least one uppercase letter and one number.
              </span>
                        </label>

                        <label className="flex flex-col gap-1.5">
                            <span className="text-xs font-semibold text-slate-700">Confirm password</span>
                            <div className="relative flex items-center">
                                <LockKeyhole size={18} className="text-gray-400 absolute left-3.5 pointer-events-none" />
                                <input
                                    type="password"
                                    placeholder="Re-enter your password"
                                    autoComplete="new-password"
                                    required
                                    className="w-full rounded-lg border border-gray-300 bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-colors"
                                />
                            </div>
                        </label>

                        <button
                            type="submit"
                            className="w-full mt-1 inline-flex items-center justify-center px-6 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 transition-colors"
                        >
                            Create Admin Account
                        </button>
                    </form>

                    {/* Continue as client */}
                    <div className="pt-4 border-t border-gray-200 flex flex-col gap-2">
                        <Link
                            to={CLIENT_REGISTER_PAGE}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-xs font-semibold text-slate-700 hover:bg-gray-100 transition-colors"
                        >
                            <User size={14} className="text-blue-700" />
                            Continue as client
                        </Link>
                    </div>
                </article>

                <p className="text-center mt-6 text-sm text-gray-500">
                    Already have an account?{' '}
                    <Link to={ADMIN_LOGIN_PAGE} className="font-semibold text-blue-700 hover:underline">
                        Sign in
                    </Link>
                </p>
            </main>

            <footer className="w-full max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2 text-gray-500">
                <span className="text-xs">Fourteen Zones Technology PL • Role: Admin</span>
                <span className="font-mono text-[11px]">POST /api/v1/auth/admin/register</span>
            </footer>
        </div>
    );
};
