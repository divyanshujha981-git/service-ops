const DEFAULT_BACKEND_HOST = "http://localhost:8000";

/**
 * Strips any hardcoded protocol/host (e.g., "http://localhost:8000") and normalizes
 * slashes so the path always starts with a single "/" while preserving query strings.
 */
function extractRelativePath(rawUrl: string): string {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
        return "/";
    }

    // Handle full URLs (e.g., "http://localhost:8000/api/v1/admin/bookings?page_size=100")
    if (/^https?:\/\//i.test(trimmed)) {
        const parsed = new URL(trimmed);
        return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    }

    // Handle relative paths (e.g., "/api/v1/admin/bookings?page_size=100" or "api/v1/...")
    return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

/**
 * Resolves an unfiltered API URL or relative path against `VITE_BACKEND_HOST`
 * (configured in `.env.development` / `.env.production`).
 *
 * Examples (when VITE_BACKEND_HOST="https://api.example.com/"):
 * - "http://localhost:8000/api/v1/admin/bookings?page_size=100"
 *     -> "https://api.example.com/api/v1/admin/bookings?page_size=100"
 * - "/api/v1/admin/bookings?page_size=100"
 *     -> "https://api.example.com/api/v1/admin/bookings?page_size=100"
 */
export function resolveApiUrl(unfilteredUrl: string): string {
    const rawHost =
        import.meta.env.VITE_BACKEND_HOST?.trim() || DEFAULT_BACKEND_HOST;

    // Remove any trailing slashes from VITE_BACKEND_HOST (e.g., "http://localhost:8000/" -> "http://localhost:8000")
    const normalizedBaseUrl = rawHost.replace(/\/+$/, "");
    const relativePath = extractRelativePath(unfilteredUrl);

    return `${normalizedBaseUrl}${relativePath}`;
}
