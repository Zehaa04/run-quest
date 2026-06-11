import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { apiFetchJson } from "../utils/api";

export default function Activities() {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        apiFetchJson("/activities")
            .then((data) => {
                const sortedActivities = [...data].sort(
                    (a, b) => new Date(b.start_date_local) - new Date(a.start_date_local)
                );

                setActivities(sortedActivities);
            })
            .catch((error) => {
                console.error(error);
                setError("Activities konnten nicht geladen werden.");
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    return (
        <div className="min-h-screen bg-darkBg text-white">
            <div className="flex">
                <aside className="w-64 min-h-screen bg-[#0b1220] border-r border-white/5 p-6 hidden lg:block">
                    <h1 className="text-2xl font-bold text-primary mb-10">
                        RunQuest
                    </h1>

                    <nav className="space-y-2">
                        <SidebarItem text="Dashboard" to="/dashboard" />
                        <SidebarItem text="Activities" to="/activities" active />
                        <SidebarItem text="Characters" to="/characters" />
                        <SidebarItem text="Monsters" to="/monsters" />
                        <SidebarItem text="Challenges" to="/challenges" />
                        <SidebarItem text="Weekly Challenge" to="/weekly-challenge" />
                        <SidebarItem text="Profile" to="/profile" />
                    </nav>
                </aside>

                <main className="flex-1 p-8">
                    <div className="mb-10">
                        <p className="text-textSecondary text-sm">
                            Home / Activities
                        </p>

                        <h1 className="text-5xl font-bold mt-2">
                            Activities
                        </h1>

                        <p className="text-gray-400 mt-3">
                            View your imported Strava running activities and performance data.
                        </p>
                    </div>

                    <div className="bg-darkSurface rounded-2xl p-8 shadow-lg">
                        <h2 className="text-2xl font-semibold mb-2">
                            Imported Runs
                        </h2>

                        <p className="text-gray-400 text-sm mb-6">
                            Your latest imported Strava runs are shown first.
                        </p>

                        {loading && <p className="text-gray-400">Loading activities...</p>}
                        {error && <p className="text-red-400">{error}</p>}

                        <div className="space-y-5">
                            {activities.map((activity) => (
                                <ActivityItem
                                    key={activity.id}
                                    activity={activity}
                                />
                            ))}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}

function SidebarItem({ text, to, active }) {
    return (
        <Link
            to={to}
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

function ActivityItem({ activity }) {
    return (
        <div className="rounded-xl p-5 border bg-[#111827] border-white/10 hover:border-primary transition">
            <div className="flex justify-between items-start gap-4 mb-5">
                <div>
                    <h3 className="text-lg font-semibold">
                        Activity #{activity.id}
                    </h3>

                    <p className="text-gray-400 text-sm mt-1">
                        {formatDate(activity.start_date_local)}
                    </p>
                </div>

                <span className="text-xs px-3 py-1 rounded-full bg-accent/20 text-accent whitespace-nowrap">
          Strava Run
        </span>
            </div>

            <div className="grid md:grid-cols-2 gap-x-8">
                <StatusRow
                    label="Moving Time"
                    value={formatMovingTime(activity.moving_time || 0)}
                />

                <StatusRow
                    label="Athlete Count"
                    value={activity.athlete_count || "-"}
                />

                <StatusRow
                    label="Elevation Gain"
                    value={`${activity.total_elevation_gain || 0} m`}
                />

                <StatusRow
                    label="Average Speed"
                    value={`${formatSpeed(activity.average_speed)} km/h`}
                />

                <StatusRow
                    label="Max Speed"
                    value={`${formatSpeed(activity.max_speed)} km/h`}
                />
            </div>
        </div>
    );
}

function StatusRow({ label, value }) {
    return (
        <div className="flex justify-between border-b border-white/5 py-3 text-sm">
      <span className="text-gray-400">
        {label}
      </span>

            <span className="font-semibold text-right">
        {value}
      </span>
        </div>
    );
}

function formatMovingTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    return `${hours}h ${minutes}min`;
}

function formatSpeed(metersPerSecond) {
    return ((metersPerSecond || 0) * 3.6).toFixed(1);
}

function formatDate(dateString) {
    if (!dateString) {
        return "-";
    }

    return new Date(dateString).toLocaleDateString("de-DE", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}