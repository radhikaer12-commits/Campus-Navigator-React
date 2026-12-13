const DEFAULT_API_BASE_URL = "https://campus-navigator-react-production.up.railway.app";

export const API_BASE_URL = (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL)
    .replace(/\/$/, "");

export const apiUrl = path => `${API_BASE_URL}/${String(path).replace(/^\//, "")}`;
