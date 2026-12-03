import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import {
    CLIENT_REGISTER_PAGE,
    CLIENT_DASHBOARD_PAGE, STORAGE_KEYS, APP_NAME // Imported your dashboard constant
} from '../helper/constants';
import { ADMIN_LOGIN_PAGE } from "../../admin/helper/constants.ts";
import {resolveApiUrl} from "../helper/mehtod.ts";

export const LoginPage: React.FC = () => {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);

    // Form State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // UI State
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch(resolveApiUrl('http://localhost:8000/api/v1/auth/login'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || 'Login failed');
            }

            // Save token and role to localStorage
            localStorage.setItem(STORAGE_KEYS.TOKEN, data.access_token);
            localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, data.refresh_token);
            localStorage.setItem(STORAGE_KEYS.ROLE, data.user.role);
            localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.user));

            // Redirect based on role using your constants
            if (data.user.role === 'ADMIN') {
                navigate('/admin/bookings'); // Replace with ADMIN_DASHBOARD_PAGE if you have one
            } else {
                navigate(CLIENT_DASHBOARD_PAGE);
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col justify-between bg-slate-50 px-4 py-8">
            {/* ... (Keep the rest of your UI exactly the same) ... */}

            <main className="w-full max-w-md mx-auto my-auto py-8">
                <article className="rounded-xl bg-white border border-gray-200 shadow-sm p-8 flex flex-col gap-6">
                    <header className="flex flex-col gap-1.5">
                        <h1 className="text-2xl font-bold text-slate-900">Sign in to ServiceOps</h1>
                        <p className="text-sm text-gray-500">
                            Access your service bookings, schedule appointments, or manage operations.
                        </p>
                    </header>

                    {error && (
                        <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg">
                            {error}
                        </div>
                    )}

                    <form className="flex flex-col gap-4" onSubmit={handleLogin}>
                        <label className="flex flex-col gap-1.5">
                            <span className="text-xs font-semibold text-slate-700">Email address</span>
                            <div className="relative flex items-center">
                                <Mail size={18} className="text-gray-400 absolute left-3.5 pointer-events-none" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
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
                                {/*<a href="#" className="text-xs font-semibold text-blue-700 hover:underline">Forgot password?</a>*/}
                            </div>
                            <div className="relative flex items-center">
                                <Lock size={18} className="text-gray-400 absolute left-3.5 pointer-events-none" />
                                <input
                                    id="login-password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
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
                            disabled={isLoading}
                            className="w-full inline-flex items-center justify-center px-6 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 transition-colors"
                        >
                            {isLoading ? 'Signing In...' : 'Sign In'}
                        </button>
                    </form>

                    <div className="pt-4 border-t border-gray-200 flex flex-col gap-2">
                        <Link
                            to={ADMIN_LOGIN_PAGE}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-xs font-semibold text-slate-700 hover:bg-gray-100 transition-colors"
                        >
                            <ShieldCheck size={14} className="text-blue-700" />
                            Continue as admin
                        </Link>
                    </div>
                </article>

                <p className="text-center mt-6 text-sm text-gray-500">
                    New to {APP_NAME}?{' '}
                    <Link to={CLIENT_REGISTER_PAGE} className="font-semibold text-blue-700 hover:underline">
                        Register an account
                    </Link>
                </p>
            </main>

        </div>
    );
};
