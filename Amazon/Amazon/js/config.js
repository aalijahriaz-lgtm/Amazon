// ==========================================
// AMAZON CLONE - SHARED CONFIG
// ==========================================
// Central place for the backend API base URL so it doesn't
// need to be hardcoded (and broken) in every page's script.
//
// Resolution order:
//   1. window.API_BASE_URL_OVERRIDE, if you set it manually
//      before this script runs (e.g. in a <script> tag in the
//      HTML, or via localStorage for quick testing on device).
//   2. A value saved in localStorage under "apiBaseUrl"
//      (handy for testing on a phone: open the site once,
//      run localStorage.setItem('apiBaseUrl','http://192.168.x.x:8000')
//      in Safari's console, then reload).
//   3. If the page itself was loaded from something other than
//      "localhost/127.0.0.1/file://" (e.g. you're viewing the
//      frontend from its own LAN IP), reuse that same hostname
//      for the API, since the backend is very likely served
//      from the same machine.
//   4. Fallback: http://127.0.0.1:8000 (local dev on the same
//      machine as the backend).
//
// IMPORTANT FOR PHONES / TABLETS (iOS, Android):
// "127.0.0.1" and "localhost" always mean "this device", never
// "my laptop running FastAPI". If you're testing on a real
// phone, you MUST set the API to your computer's LAN IP, e.g.:
//   http://192.168.1.23:8000
// Find your LAN IP with `ipconfig` (Windows) or `ifconfig`/
// `ipconfig getifaddr en0` (Mac), and make sure the backend is
// started with --host 0.0.0.0 so it accepts non-local connections:
//   uvicorn app.main:app --host 0.0.0.0 --port 8000
// ==========================================

const API_BASE_URL = (function () {

    // 1. Manual override set directly on window before this loads
    if (typeof window.API_BASE_URL_OVERRIDE === "string" && window.API_BASE_URL_OVERRIDE.trim()) {
        return window.API_BASE_URL_OVERRIDE.trim().replace(/\/$/, "");
    }

    // 2. Manual override saved in localStorage
    try {
        const saved = localStorage.getItem("apiBaseUrl");
        if (saved && saved.trim()) {
            return saved.trim().replace(/\/$/, "");
        }
    } catch (e) {
        // localStorage can throw in some private-browsing contexts; ignore
    }

    // 3. Reuse the page's own hostname if it's not localhost/loopback/file
    const host = window.location.hostname;
    const isLocalHost = !host || host === "localhost" || host === "127.0.0.1";

    if (!isLocalHost) {
        return `${window.location.protocol}//${host}:8000`;
    }

    // 4. Fallback for local dev (same machine as backend)
    return "http://127.0.0.1:8000";

})();

const API_URL_PRODUCTS = `${API_BASE_URL}/api/products`;

// ==========================================
// SUPABASE CLIENT (frontend auth)
// ==========================================
// The anon key is safe to expose in frontend code — it only allows
// what your Row Level Security policies permit. Never put the
// service_role key here.
//
// Requires the Supabase JS SDK to be loaded before this file, e.g.:
// <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js"></script>
// <script src="js/config.js"></script>

const SUPABASE_URL = "https://ibqnmbgqwwegiulkauxt.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlicW5tYmdxd3dlZ2l1bGthdXh0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ0ODIxMjQsImV4cCI6MjEwMDA1ODEyNH0.roJqkoMSmkkpV3DT9JR8yAHRXSMRL0IixekrMnHKGp4";

const supabaseClient = (typeof supabase !== "undefined")
    ? supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

if (!supabaseClient) {
    console.error(
        "Supabase JS SDK not found. Make sure this script tag is included " +
        "BEFORE js/config.js on this page:\n" +
        '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js"></script>'
    );
}

// Small helper so pages can show a clear message instead of a silent
// network failure when the backend can't be reached (e.g. wrong IP,
// backend not running, backend bound to 127.0.0.1 instead of 0.0.0.0).
async function apiFetch(path, options) {

    const url = path.startsWith("http") ? path : `${API_BASE_URL}${path}`;

    try {

        const response = await fetch(url, options);
        return response;

    } catch (error) {

        console.error(`API request failed: ${url}`, error);
        throw new Error(
            `Could not reach the API at ${API_BASE_URL}. ` +
            `If you're testing on a phone, make sure API_BASE_URL points to ` +
            `your computer's LAN IP (not 127.0.0.1) and that the backend was ` +
            `started with --host 0.0.0.0.`
        );

    }

}
