export const APP_NAME = 'Service Ops'


export const ADMIN_REGISTER_PAGE = '/admin/register'
export const ADMIN_LOGIN_PAGE = '/admin/login'
export const ADMIN_DASHBOARD_PAGE = '/admin/dashboard'
export const ADMIN_SERVICES_PAGE = '/admin/services'
export const ADMIN_ADD_SERVICES_PAGE = '/admin/add_services'
export const ADMIN_BOOKINGS_PAGE = '/admin/bookings'



export const AUTH_TOKEN_KEY = 'auth_token';
export const AUTH_USER_KEY = 'auth_user';
export const AUTH_ROLE_KEY = 'auth_role';


export const BOOKING_STATUS = {
    PENDING: 'PENDING',
    CONFIRMED: 'CONFIRMED',
    IN_PROGRESS: 'IN_PROGRESS',
    COMPLETED: 'COMPLETED',
    CANCELLED: 'CANCELLED',
} as const;

export type BookingStatus = keyof typeof BOOKING_STATUS;

export const SERVICE_AVAILABILITY = {
    ACTIVE: 'Active',
    INACTIVE: 'Inactive',
} as const;

export type ServiceAvailability =
    (typeof SERVICE_AVAILABILITY)[keyof typeof SERVICE_AVAILABILITY];
