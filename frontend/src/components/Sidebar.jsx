import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {apiFetch} from "../utils/api.js";

const NAV_ITEMS = [
    { text: "Dashboard", to: "/dashboard" },
    { text: "Activities", to: "/activities" },
    { text: "Characters", to: "/characters" },
    { text: "Roadmap", to: "/roadmap" },
    { text: "Challenges", to: "/challenges" },
    { text: "Weekly Challenge", to: "/weekly-challenge" },
    { text: "Profile", to: "/profile" },
];

function NavItem({ text, to, onClick }) {
    const { pathname } = useLocation();
    const active = pathname === to || pathname.startsWith(to + "/");

    return (
        <Link
            to={to}
            onClick={onClick}
            className={`block px-4 py-3 rounded-xl transition text-sm ${
                active
                    ? "bg-primary text-white"
                    : "text-gray-300 hover:bg-white/5 hover:text-white"
            }`}
        >
            {text}
        </Link>
    );
}

function HamburgerIcon() {
    return (
        <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
    );
}

async function handleLogout() {
    try {
        await apiFetch("/auth/logout", { method: "POST" });
    } catch (e) {
        console.error(e);
    } finally {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("user");
        window.location.href = "/login";
    }
}

export default function Sidebar() {
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);

    return (
        <>
            {/* desktop sidebar */}
            <aside className="hidden lg:flex flex-col w-64 min-h-screen bg-[#0b1220] border-r border-white/5 p-6 flex-shrink-0">
                <h1 className="text-2xl font-bold text-primary mb-10">RunQuest</h1>
                <nav className="space-y-2">
                    {NAV_ITEMS.map((item) => (
                        <NavItem key={item.to} text={item.text} to={item.to} />
                    ))}
                </nav>
                <div className="pt-6 mt-6 border-t border-white/5">
                    <button
                        onClick={handleLogout}
                        className="w-full px-4 py-3 rounded-xl text-sm text-gray-300 hover:bg-white/5 hover:text-white transition text-left"
                    >
                        Logout
                    </button>
                </div>
            </aside>

            {/* movile fixed top bar */}
            <div className="lg:hidden fixed top-0 inset-x-0 z-40 bg-[#0b1220] border-b border-white/5 h-14 flex items-center px-4">
                <button
                    onClick={() => setOpen(true)}
                    className="text-gray-300 hover:text-white p-1 -ml-1"
                    aria-label="Open navigation"
                >
                    <HamburgerIcon />
                </button>
                <span className="ml-3 text-lg font-bold text-primary">RunQuest</span>
            </div>

            {/* mobile backdrop */}
            {open && (
                <div
                    className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
                    onClick={close}
                    aria-hidden="true"
                />
            )}

            {/* mobile slide in drawer */}
            <aside
                className={`lg:hidden fixed top-0 left-0 bottom-0 z-50 w-64 bg-[#0b1220] border-r border-white/5 p-6 flex flex-col transform transition-transform duration-200 ${
                    open ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="flex items-center justify-between mb-10">
                    <h1 className="text-2xl font-bold text-primary">RunQuest</h1>
                    <button
                        onClick={close}
                        className="text-gray-400 hover:text-white text-xl leading-none"
                        aria-label="Close navigation"
                    >
                        ✕
                    </button>
                </div>
                <nav className="space-y-2">
                    {NAV_ITEMS.map((item) => (
                        <NavItem key={item.to} text={item.text} to={item.to} onClick={close} />
                    ))}
                </nav>
                <div className="pt-6 mt-6 border-t border-white/5">
                    <button
                        onClick={handleLogout}
                        className="w-full px-4 py-3 rounded-xl text-sm text-gray-300 hover:bg-white/5 hover:text-white transition text-left"
                    >
                        Logout
                    </button>
                </div>
            </aside>
        </>
    );
}