import { useEffect, useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Monitor,
    CalendarDays,
    Plus,
    LogOut,
} from 'lucide-react';
import {
    CLIENT_DASHBOARD_PAGE,
    CLIENT_SERVICES_PAGE,
    CLIENT_BOOKING_PAGE,
    CLIENT_LOGIN_PAGE,
    STORAGE_KEYS,
    APP_NAME, APP_LOGO,
} from '../helper/constants';

interface SessionUser {
    name: string;
    email: string;
    initials: string;
}

/** Decode the payload of a JWT without verifying the signature. */
function decodeJwtPayload(token: string): Record<string, unknown> | null {
    try {
        const base64Url = token.split('.')[1];
        if (!base64Url) return null;
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const json = decodeURIComponent(
            atob(base64)
                .split('')
                .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        );
        return JSON.parse(json);
    } catch {
        return null;
    }
}

/** Derive a display-friendly user object from the stored JWT payload. */
function userFromToken(token: string): SessionUser | null {
    const payload = decodeJwtPayload(token);
    if (!payload) return null;

    // Your backend token only has 'sub' and 'role' (no name/email)
    const name = (payload.role as string) || 'User';
    const email = '';
    const initials = name.substring(0, 2).toUpperCase();

    return { name, email, initials };
}

export const ClientLayout = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState<SessionUser | null>(null);
    const [checkingAuth, setCheckingAuth] = useState(true);

    // --- Auth guard ------------------------------------------------------
    useEffect(() => {
        const token = localStorage.getItem(STORAGE_KEYS.TOKEN);

        if (!token) {
            navigate(CLIENT_LOGIN_PAGE, { replace: true });
            return;
        }

        // Optionally: reject expired tokens client-side
        const payload = decodeJwtPayload(token);
        if (payload?.exp && (payload.exp as number) * 1000 < Date.now()) {
            localStorage.removeItem(STORAGE_KEYS.TOKEN);
            localStorage.removeItem(STORAGE_KEYS.USER);
            navigate(CLIENT_LOGIN_PAGE, { replace: true });
            return;
        }

        // Prefer cached user blob; fall back to decoding the JWT
        const cached = localStorage.getItem(STORAGE_KEYS.USER);
        if (cached) {
            try {
                // Your login page saves the full user object here (id, email, full_name, role)
                const parsed = JSON.parse(cached);
                const name = parsed.full_name || 'User';
                const email = parsed.email || '';
                const initials = name
                    .split(' ')
                    .map((n: string) => n[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase();

                setUser({ name, email, initials });
            } catch {
                setUser(userFromToken(token));
            }
        } else {
            setUser(userFromToken(token));
        }

        setCheckingAuth(false);
    }, [navigate]);

    // --- Logout ----------------------------------------------------------
    const handleLogout = () => {
        localStorage.removeItem(STORAGE_KEYS.TOKEN);
        localStorage.removeItem(STORAGE_KEYS.USER);
        localStorage.removeItem(STORAGE_KEYS.ROLE);
        localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
        navigate(CLIENT_LOGIN_PAGE, { replace: true });
    };

    // --- Prevent flash of protected UI -----------------------------------
    if (checkingAuth) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-300 border-t-slate-800" />
            </div>
        );
    }

    const navItems = [
        { name: 'Dashboard', path: CLIENT_DASHBOARD_PAGE, icon: LayoutDashboard },
        { name: 'Browse Services', path: CLIENT_SERVICES_PAGE, icon: Monitor },
        { name: 'My Bookings', path: CLIENT_BOOKING_PAGE, icon: CalendarDays },
    ];

    return (
        <div className="flex h-screen w-full bg-gray-50 font-sans text-slate-900">
            {/* Sidebar */}
            <aside className="w-64 flex-shrink-0 bg-white border-r border-gray-200 flex flex-col justify-between">
                <div>
                    {/* Logo Area */}
                    <div className="h-16 flex items-center px-6 border-b border-gray-100">
                        <div className="flex items-center gap-2">
                            <div className="bg-slate-800 text-white p-1.5 rounded-md">
                                {/*<svg*/}
                                {/*    xmlns="http://www.w3.org/2000/svg"*/}
                                {/*    width="16"*/}
                                {/*    height="16"*/}
                                {/*    viewBox="0 0 24 24"*/}
                                {/*    fill="none"*/}
                                {/*    stroke="currentColor"*/}
                                {/*    strokeWidth="2"*/}
                                {/*    strokeLinecap="round"*/}
                                {/*    strokeLinejoin="round"*/}
                                {/*>*/}
                                {/*    <rect width="18" height="18" x="3" y="3" rx="2"/>*/}
                                {/*    <path d="M3 9h18"/>*/}
                                {/*    <path d="M9 21V9"/>*/}
                                {/*</svg>*/}
                                <img
                                    src={APP_LOGO}
                                    alt="Layout icon"
                                    width="18"
                                    height="18"
                                />
                            </div>
                            <div className="flex flex-col leading-none">
                                <span className="font-bold text-slate-800 text-sm">{APP_NAME}</span>
                                <span className="text-[10px] text-gray-500">Customer Portal</span>
                            </div>
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="p-4 space-y-1">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <NavLink
                                    key={item.name}
                                    to={item.path}
                                    end={item.path === CLIENT_BOOKING_PAGE}
                                    className={({ isActive }) =>
                                        `w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                            isActive
                                                ? 'bg-blue-50 text-blue-700'
                                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                        }`
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            <div className="flex items-center gap-3">
                                                <Icon
                                                    size={18}
                                                    className={isActive ? 'text-blue-600' : 'text-gray-400'}
                                                />
                                                {item.name}
                                            </div>

                                        </>
                                    )}
                                </NavLink>
                            );
                        })}
                    </nav>
                </div>

                {/* User Profile Footer */}
                <div className="p-4 border-t border-gray-100">
                    <div className="flex items-center gap-3 hover:bg-gray-50 p-2 rounded-lg transition-colors">
                        <div className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {user?.initials || '??'}
                        </div>
                        <div className="flex flex-col overflow-hidden">
                            <span className="text-sm font-semibold text-slate-800 truncate">
                                {user?.name || 'Unknown user'}
                            </span>
                            <span className="text-[11px] text-gray-500 truncate">
                                {user?.email || ''}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={handleLogout}
                            aria-label="Sign out"
                            title="Sign out"
                            className="ml-auto text-gray-400 hover:text-red-600 transition-colors"
                        >
                            <LogOut size={16} />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Header */}
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 flex-shrink-0">
                    <h1 className="text-xl font-bold text-slate-800">Dashboard</h1>

                    <div className="flex items-center gap-4">
                        <NavLink
                            to={`${CLIENT_BOOKING_PAGE}/new`}
                            className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                        >
                            <Plus size={16} />
                            New Booking
                        </NavLink>
                    </div>
                </header>

                {/* Child routes render here */}
                <main className="flex-1 overflow-y-auto p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};
