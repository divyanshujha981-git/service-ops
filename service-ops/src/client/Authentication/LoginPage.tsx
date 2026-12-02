import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, Mail, Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import {
    CLIENT_REGISTER_PAGE,

} from '../helper/constants';
import {ADMIN_LOGIN_PAGE} from "../../admin/helper/constants.ts";

export const LoginPage: React.FC = () => {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="min-h-screen flex flex-col justify-between bg-slate-50 px-4 py-8">
            <header className="w-full max-w-5xl mx-auto flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded bg-slate-900 text-white flex items-center justify-center">
                        <Layers size={20} />
                    </div>
                    <div>
                        <span className="font-bold text-sm text-slate-900 block leading-none">Fourteen Zones</span>
                        <span className="text-xs text-gray-500">ServiceOps Portal</span>
                    </div>
                </div>
                <Link to={CLIENT_REGISTER_PAGE} className="text-sm font-semibold text-blue-700 hover:underline">
                    Create an account
                </Link>
            </header>

            <main className="w-full max-w-md mx-auto my-auto py-8">
                <article className="rounded-xl bg-white border border-gray-200 shadow-sm p-8 flex flex-col gap-6">
                    <header className="flex flex-col gap-1.5">
                        <h1 className="text-2xl font-bold text-slate-900">Sign in to ServiceOps</h1>
                        <p className="text-sm text-gray-500">
                            Access your service bookings, schedule appointments, or manage operations.
                        </p>
                    </header>

                    <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
                        <label className="flex flex-col gap-1.5">
                            <span className="text-xs font-semibold text-slate-700">Email address</span>
                            <div className="relative flex items-center">
                                <Mail size={18} className="text-gray-400 absolute left-3.5 pointer-events-none" />
                                <input
                                    type="email"
                                    defaultValue="priya.nair@acme-ops.io"
                                    placeholder="you@company.com"
                                    inputMode="email"
                                    required
                                    className="w-full rounded-lg border border-gray-300 bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-colors"
                                />
                            </div>
                        </label>

                        <div className="flex flex-col gap-1.5">
                            <div className="flex items-center justify-between">
                                <label htmlFor="login-password" className="text-xs font-semibold text-slate-700">Password</label>
                                <a href="#" className="text-xs font-semibold text-blue-700 hover:underline">Forgot password?</a>
                            </div>
                            <div className="relative flex items-center">
                                <Lock size={18} className="text-gray-400 absolute left-3.5 pointer-events-none" />
                                <input
                                    id="login-password"
                                    type={showPassword ? 'text' : 'password'}
                                    defaultValue="password123"
                                    autoComplete="current-password"
                                    required
                                    className="w-full rounded-lg border border-gray-300 bg-white pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-colors"
                                />
                                <button
                                    type="button"
                                    aria-label="Toggle password visibility"
                                    onClick={() => setShowPassword((s) => !s)}
                                    className="absolute right-3 text-gray-400 hover:text-slate-900"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                            <label className="inline-flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    defaultChecked
                                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                />
                                <span className="text-xs text-gray-600">Keep me signed in on this device</span>
                            </label>
                        </div>

                        <button
                            type="submit"
                            className="w-full inline-flex items-center justify-center px-6 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 transition-colors"
                        >
                            Sign In
                        </button>
                    </form>

                    {/* Continue as user */}
                    <div className="pt-4 border-t border-gray-200 flex flex-col gap-2">
                        <Link
                            to={ADMIN_LOGIN_PAGE}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-xs font-semibold text-slate-700 hover:bg-gray-100 transition-colors"
                        >
                            <ShieldCheck size={14} className="text-blue-700" />
                            Continue as user
                        </Link>
                    </div>
                </article>

                <p className="text-center mt-6 text-sm text-gray-500">
                    New to Fourteen Zones?{' '}
                    <Link to={CLIENT_REGISTER_PAGE} className="font-semibold text-blue-700 hover:underline">
                        Register an account
                    </Link>
                </p>
            </main>

            <footer className="w-full max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2 text-gray-500">
                <span className="text-xs">Fourteen Zones Technology PL • JWT Secured Session</span>
            </footer>
        </div>
    );
};
