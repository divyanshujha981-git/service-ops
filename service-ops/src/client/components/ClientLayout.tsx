import { Outlet, NavLink } from 'react-router-dom';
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
} from '../helper/constants';

export const ClientLayout = () => {
    const navItems = [
        { name: 'Dashboard', path: CLIENT_DASHBOARD_PAGE, icon: LayoutDashboard },
        { name: 'Browse Services', path: CLIENT_SERVICES_PAGE, icon: Monitor },
        { name: 'My Bookings', path: CLIENT_BOOKING_PAGE, icon: CalendarDays, badge: 2 },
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
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <rect width="18" height="18" x="3" y="3" rx="2" />
                                    <path d="M3 9h18" />
                                    <path d="M9 21V9" />
                                </svg>
                            </div>
                            <div className="flex flex-col leading-none">
                                <span className="font-bold text-slate-800 text-sm">Fourteen Zones</span>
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
                                            {item.badge && (
                                                <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          {item.badge}
                        </span>
                                            )}
                                        </>
                                    )}
                                </NavLink>
                            );
                        })}
                    </nav>
                </div>

                {/* User Profile Footer */}
                <div className="p-4 border-t border-gray-100">
                    <div className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors">
                        <div className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center text-white text-xs font-bold">
                            PN
                        </div>
                        <div className="flex flex-col overflow-hidden">
                            <span className="text-sm font-semibold text-slate-800 truncate">Priya Nair</span>
                            <span className="text-[11px] text-gray-500 truncate">priya.nair@abctech.sg</span>
                        </div>
                        <LogOut size={16} className="ml-auto text-gray-400" />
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
