import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css'
import {ClientLayout} from "./client/components/ClientLayout.tsx";
import {RegisterPage} from "./client/Authentication/RegisterPage.tsx";
import {LoginPage} from "./client/Authentication/LoginPage.tsx";
import {
    CLIENT_BOOKING_PAGE,
    CLIENT_DASHBOARD_PAGE, CLIENT_LOGIN_PAGE,
    CLIENT_REGISTER_PAGE,
    CLIENT_SERVICES_PAGE
} from "./client/helper/constants.ts";
import {
    ADMIN_BOOKINGS_PAGE,
    ADMIN_DASHBOARD_PAGE,
    ADMIN_LOGIN_PAGE,
    ADMIN_REGISTER_PAGE, ADMIN_SERVICES_PAGE,
} from "./admin/helper/constants.ts";
import {AdminRegisterPage} from "./admin/Authentication/RegisterPage.tsx";
import {AdminLoginPage} from "./admin/Authentication/LoginPage.tsx";
import {AdminLayout} from "./admin/components/AdminLayout.tsx";
import {AdminDashboardPage} from "./admin/dashboard/adminDashboard.tsx";
import {AdminServicePage} from "./admin/servicePage/adminServicePage.tsx";
import {AdminBookingPage} from "./admin/bookingPage/adminBookingPage.tsx";

// --- Page Components ---
const DashboardPage = () => (
    <div>
      <h2 className="text-2xl font-semibold mb-2">Welcome back, Priya</h2>
      <p className="text-gray-500 mb-6">
        Track your active work and appointments and schedule new technical sessions.
      </p>
    </div>
);

const BrowseServicesPage = () => (
    <div>
      <h2 className="text-2xl font-semibold mb-2">Browse Services</h2>
      <p className="text-gray-500">Explore our catalog of services.</p>
    </div>
);

const MyBookingsPage = () => (
    <div>
      <h2 className="text-2xl font-semibold mb-2">My Bookings</h2>
      <p className="text-gray-500">View and manage your bookings.</p>
    </div>
);



// --- App Component ---
const App= () => {
  return (
      <BrowserRouter>
        <Routes>

            <Route path={CLIENT_REGISTER_PAGE} element={<RegisterPage />} />
            <Route path={CLIENT_LOGIN_PAGE} element={<LoginPage />} />
            <Route element={<ClientLayout />}>
                <Route index element={<Navigate to={CLIENT_DASHBOARD_PAGE} replace />} />
                <Route path={CLIENT_DASHBOARD_PAGE} element={<DashboardPage />} />
                <Route path={CLIENT_SERVICES_PAGE} element={<BrowseServicesPage />} />
                <Route path={CLIENT_BOOKING_PAGE} element={<MyBookingsPage />} />
            </Route>


            <Route path={ADMIN_LOGIN_PAGE} element={<AdminLoginPage />} />
            <Route path={ADMIN_REGISTER_PAGE} element={<AdminRegisterPage />} />

            <Route  element={<AdminLayout />}>
                <Route index element={<Navigate to={ADMIN_DASHBOARD_PAGE} replace />} />
                <Route path={ADMIN_DASHBOARD_PAGE} element={<AdminDashboardPage />} />
                <Route path={ADMIN_SERVICES_PAGE} element={<AdminServicePage />} />
                <Route path={ADMIN_BOOKINGS_PAGE} element={<AdminBookingPage />} />
            </Route>

        </Routes>
      </BrowserRouter>
  );
};

export default App;
