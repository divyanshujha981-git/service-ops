import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css'
import {ClientLayout} from "./client/components/ClientLayout.tsx";
import {RegisterPage} from "./client/Authentication/RegisterPage.tsx";
import {LoginPage} from "./client/Authentication/LoginPage.tsx";
import {
    CLIENT_BOOKING_PAGE,
    CLIENT_DASHBOARD_PAGE, CLIENT_LOGIN_PAGE,
    CLIENT_REGISTER_PAGE,
    CLIENT_SERVICES_PAGE,
    CLIENT_SERVICE_DETAILS_PAGE, CLIENT_NEW_BOOKING_PAGE
} from "./client/helper/constants.ts";
import {
    ADMIN_ADD_SERVICES_PAGE,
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
import {ClientDashboardPage} from "./client/dashboard/clientDashboardPage.tsx";
import {ClientServicePage} from "./client/servicePage/clientServicePage.tsx";
import {ClientBookingsPage} from "./client/bookingPage/clientBookingPage.tsx";
import {ClientServiceDetailsPage} from "./client/serviceDetails/clientServiceDetails.tsx";
import {ClientNewBookingPage} from "./client/newBooking/clientNewBooking.tsx";
import {AdminAddServicePage} from "./admin/addService/AdminAddServicePage.tsx";




// --- App Component ---
const App= () => {
  return (
      <BrowserRouter>
        <Routes>

            <Route path={CLIENT_REGISTER_PAGE} element={<RegisterPage />} />
            <Route path={CLIENT_LOGIN_PAGE} element={<LoginPage />} />
            <Route element={<ClientLayout />}>
                <Route index element={<Navigate to={CLIENT_DASHBOARD_PAGE} replace />} />
                <Route path={CLIENT_DASHBOARD_PAGE} element={<ClientDashboardPage />} />
                <Route path={CLIENT_SERVICES_PAGE} element={<ClientServicePage />} />
                <Route path={CLIENT_SERVICE_DETAILS_PAGE} element={<ClientServiceDetailsPage />} />
                <Route path={CLIENT_BOOKING_PAGE} element={<ClientBookingsPage />} />
                <Route path={CLIENT_NEW_BOOKING_PAGE} element={<ClientNewBookingPage />} />
            </Route>


            <Route path={ADMIN_LOGIN_PAGE} element={<AdminLoginPage />} />
            <Route path={ADMIN_REGISTER_PAGE} element={<AdminRegisterPage />} />

            <Route  element={<AdminLayout />}>
                <Route index element={<Navigate to={ADMIN_DASHBOARD_PAGE} replace />} />
                <Route path={ADMIN_DASHBOARD_PAGE} element={<AdminDashboardPage />} />
                <Route path={ADMIN_SERVICES_PAGE} element={<AdminServicePage />} />
                <Route path={ADMIN_BOOKINGS_PAGE} element={<AdminBookingPage />} />
                <Route path={ADMIN_ADD_SERVICES_PAGE} element={<AdminAddServicePage />} />
            </Route>

        </Routes>
      </BrowserRouter>
  );
};

export default App;
