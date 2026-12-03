import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, LockKeyhole, ShieldCheck } from 'lucide-react';
import { CLIENT_LOGIN_PAGE } from '../helper/constants';
import { ADMIN_REGISTER_PAGE } from "../../admin/helper/constants.ts";
import {resolveApiUrl} from "../helper/mehtod.ts";

export const RegisterPage: React.FC = () => {
    const navigate = useNavigate();

    // Form State
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // UI State
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch(resolveApiUrl('http://localhost:8000/api/v1/auth/register'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email,
                    full_name: fullName,
                    password
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                // Handle Pydantic validation arrays or standard error string
                const errorMsg = Array.isArray(data.detail)
                    ? data.detail[0].msg
                    : (data.detail || 'Registration failed');
                throw new Error(errorMsg);
            }

            // Registration successful, redirect to login
            navigate(CLIENT_LOGIN_PAGE);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col justify-between bg-slate-50 px-4 py-8">

            <main className="w-full max-w-md mx-auto my-auto py-8">
                <article className="rounded-xl bg-white border border-gray-200 shadow-sm p-8 flex flex-col gap-6">
                    <header className="flex flex-col gap-1.5">
                        <h1 className="text-2xl font-bold text-slate-900">Create your account</h1>
                        <p className="text-sm text-gray-500">
                            Register as a customer to browse services and manage your bookings.
                        </p>
                    </header>

                    {/* Error Message Display */}
                    {error && (
                        <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg">
                            {error}
                        </div>
                    )}

                    <form className="flex flex-col gap-4" onSubmit={handleRegister}>
                        <label className="flex flex-col gap-1.5">
                            <span className="text-xs font-semibold text-slate-700">Full name</span>
                            <input
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder="e.g. Priya Nair"
                                required
                                className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-colors"
                            />
                        </label>

                        <label className="flex flex-col gap-1.5">
                            <span className="text-xs font-semibold text-slate-700">Work email</span>
                            <div className="relative flex items-center">
                                <Mail size={18} className="text-gray-400 absolute left-3.5 pointer-events-none" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="priya.nair@acme-ops.io"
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
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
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
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Re-enter your password"
                                    autoComplete="new-password"
                                    required
                                    className="w-full rounded-lg border border-gray-300 bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-colors"
                                />
                            </div>
                        </label>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full mt-1 inline-flex items-center justify-center px-6 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 transition-colors"
                        >
                            {isLoading ? 'Creating Account...' : 'Create Account'}
                        </button>
                    </form>

                    <div className="pt-4 border-t border-gray-200 flex flex-col gap-2">
                        <Link
                            to={ADMIN_REGISTER_PAGE}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-gray-50 border border-gray-200 text-xs font-semibold text-slate-700 hover:bg-gray-100 transition-colors"
                        >
                            <ShieldCheck size={14} className="text-blue-700" />
                            Continue as admin
                        </Link>
                    </div>
                </article>

                <p className="text-center mt-6 text-sm text-gray-500">
                    Already have an account?{' '}
                    <Link to={CLIENT_LOGIN_PAGE} className="font-semibold text-blue-700 hover:underline">
                        Sign in
                    </Link>
                </p>
            </main>

        </div>
    );
};
