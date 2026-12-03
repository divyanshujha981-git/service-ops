import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, User } from 'lucide-react';
import { ADMIN_LOGIN_PAGE } from '../helper/constants';
import { CLIENT_REGISTER_PAGE } from "../../client/helper/constants";

export const AdminRegisterPage: React.FC = () => {
    return (
        <div className="min-h-screen flex flex-col justify-between bg-slate-50 px-4 py-8">

            <main className="w-full max-w-md mx-auto my-auto py-8">
                <article className="rounded-xl bg-white border border-gray-200 shadow-sm p-8 flex flex-col gap-6 text-center items-center">

                    <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-2">
                        <ShieldAlert size={32} className="text-red-600" />
                    </div>

                    <header className="flex flex-col gap-1.5">
                        <h1 className="text-2xl font-bold text-slate-900">Registration Restricted</h1>
                        <p className="text-sm text-gray-500">
                            Public registration for administrator accounts is not permitted for security reasons.
                        </p>
                    </header>

                    <div className="bg-gray-50 border border-gray-200 p-4 rounded-lg text-sm text-gray-600 text-left w-full mt-2">
                        <p className="font-semibold text-slate-700 mb-1">Are you an admin?</p>
                        Please contact your system administrator or IT department to have your account provisioned.
                    </div>

                    <Link
                        to={ADMIN_LOGIN_PAGE}
                        className="w-full mt-4 inline-flex items-center justify-center px-6 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
                    >
                        Return to Admin Login
                    </Link>

                    {/* Continue as client */}
                    <div className="pt-4 border-t border-gray-200 flex flex-col gap-2 w-full mt-2">
                        <Link
                            to={CLIENT_REGISTER_PAGE}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-gray-200 text-xs font-semibold text-slate-700 hover:bg-gray-50 transition-colors"
                        >
                            <User size={14} className="text-blue-700" />
                            Need a customer account? Register here
                        </Link>
                    </div>
                </article>
            </main>

        </div>
    );
};
