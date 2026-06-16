import { useLocation } from "react-router-dom";
import { apiFetch } from "../utils/api";

const PUBLIC_PATHS = new Set(["/", "/login", "/register", "/auth/callback"]);

export default function LogoutButton() {
  const location = useLocation();
  const isPublicPath = PUBLIC_PATHS.has(location.pathname);
  const isLoggedIn = Boolean(localStorage.getItem("access_token"));

  if (isPublicPath || !isLoggedIn) {
    return null;
  }

  async function handleLogout() {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } catch (error) {
      console.error(error);
    } finally {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="fixed right-6 top-6 z-50 bg-primary hover:bg-primaryDark px-4 py-2 rounded-lg text-sm font-medium text-white shadow-lg transition"
    >
      Logout
    </button>
  );
}
