import { useEffect, useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Package,
    ClipboardList,
    Plus,
    LogOut,
} from 'lucide-react';
import {
    ADMIN_DASHBOARD_PAGE,
    ADMIN_SERVICES_PAGE,
    ADMIN_BOOKINGS_PAGE,
    ADMIN_LOGIN_PAGE, ADMIN_ADD_SERVICES_PAGE, APP_NAME,
} from '../helper/constants';
import {APP_LOGO, STORAGE_KEYS} from '../../client/helper/constants';

interface SessionUser {
    name: string;
    role: string;
    initials: string;
}

export const AdminLayout = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState<SessionUser | null>(null);

    useEffect(() => {
        const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
        const role = localStorage.getItem(STORAGE_KEYS.ROLE);
        const storedUser = localStorage.getItem(STORAGE_KEYS.USER);

        // Auth Guard: Must have token and must be an ADMIN
        if (!token || role !== 'ADMIN') {
            navigate(ADMIN_LOGIN_PAGE, { replace: true });
            return;
        }

        // Extract user data
        if (storedUser) {
            try {
                const parsed = JSON.parse(storedUser);
                const name = parsed.full_name || 'Admin User';
                const initials = name
                    .split(' ')
                    .map((n: string) => n[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase();

                setUser({ name, role: parsed.role, initials });
            } catch (e) {
                setUser({ name: 'Admin User', role: 'ADMIN', initials: 'AU' });
            }
        }
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem(STORAGE_KEYS.TOKEN);
        localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.ROLE);
        localStorage.removeItem(STORAGE_KEYS.USER);
        navigate(ADMIN_LOGIN_PAGE, { replace: true });
    };

    const navItems = [
        { name: 'Admin Dashboard', path: ADMIN_DASHBOARD_PAGE, icon: LayoutDashboard },
        { name: 'Service Management', path: ADMIN_SERVICES_PAGE, icon: Package },
        { name: 'Booking Management', path: ADMIN_BOOKINGS_PAGE, icon: ClipboardList }, // Removed hardcoded badge
    ];

    return (
        <div className="flex flex-col lg:flex-row h-screen w-full bg-slate-50 font-sans text-slate-900">
            {/* Sidebar */}
            <aside className="w-full lg:w-64 flex-shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-gray-200 flex flex-col justify-between lg:h-screen">
                <div>
                    {/* Logo Area */}
                    <div className="h-16 flex items-center px-6 border-b border-gray-100">
                        <div className="flex items-center gap-2">
                            <div className="bg-slate-900 text-white p-1.5 rounded-md">
                                <img
                                    src={APP_LOGO}
                                    alt="Layout icon"
                                    width="18"
                                    height="18"
                                />
                            </div>
                            <div className="flex flex-col leading-none">
                                <span className="font-bold text-slate-800 text-sm">{APP_NAME}</span>
                                <span className="text-[10px] text-blue-700 font-semibold">Admin Console</span>
                            </div>
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="p-4 flex flex-row lg:flex-col gap-1.5 overflow-x-auto">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <NavLink
                                    key={item.name}
                                    to={item.path}
                                    end={item.path === ADMIN_BOOKINGS_PAGE}
                                    className={({ isActive }) =>
                                        `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
                                            isActive
                                                ? 'bg-blue-50 text-blue-900'
                                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                        }`
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            <Icon
                                                size={18}
                                                className={isActive ? 'text-blue-700' : 'text-gray-400'}
                                            />
                                            <span>{item.name}</span>
                                        </>
                                    )}
                                </NavLink>
                            );
                        })}
                    </nav>
                </div>

                {/* User Profile Footer */}
                <div className="hidden lg:flex items-center justify-between gap-2 p-4 border-t border-gray-100">
                    <div className="flex items-center gap-2 min-w-0">
                        <div className="h-9 w-9 rounded-full bg-slate-900 flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {user?.initials || '??'}
                        </div>
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-800 truncate">
                                {user?.name || 'Loading...'}
                            </p>
                            <p className="text-xs text-gray-500 truncate">System Administrator</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        aria-label="Sign out"
                        className="p-1.5 rounded text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    >
                        <LogOut size={18} />
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 lg:h-screen">
                {/* Header */}
                <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 lg:px-8 flex-shrink-0">
                    <h1 className="text-lg font-bold text-slate-800">Admin Portal</h1>

                    <div className="flex items-center gap-4">
                        <NavLink
                            to={ADMIN_ADD_SERVICES_PAGE}
                            className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                        >
                            <Plus size={16} />
                            Add Service
                        </NavLink>
                    </div>
                </header>

                {/* Child routes render here */}
                <main className="flex-1 overflow-y-auto p-6 lg:p-8">
                    <div className="max-w-6xl w-full mx-auto">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};
