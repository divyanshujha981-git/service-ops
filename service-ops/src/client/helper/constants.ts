export const APP_NAME = 'Service Ops'
export const APP_LOGO = new URL('../../../vite.svg', import.meta.url).href;


export const CLIENT_REGISTER_PAGE = '/client/register'
export const CLIENT_LOGIN_PAGE = '/client/login'
export const CLIENT_DASHBOARD_PAGE = '/client/dashboard'
export const CLIENT_BOOKING_PAGE = '/client/booking'
export const CLIENT_SERVICES_PAGE = '/client/services'
export const CLIENT_SERVICE_DETAILS_PAGE = '/client/services/:id'
export const CLIENT_NEW_BOOKING_PAGE = '/client/booking/new'


export const STORAGE_KEYS = {
    TOKEN: 'token',
    REFRESH_TOKEN: 'refresh_token',
    ROLE: 'role',
    USER: 'user',
} as const;
