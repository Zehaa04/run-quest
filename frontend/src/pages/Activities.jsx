import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { apiFetch, apiFetchJson } from "../utils/api";

const PAGE_SIZE = 10;

export default function Activities() {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [syncing, setSyncing] = useState(false);
    const [syncMessage, setSyncMessage] = useState("");
    const [stravaConnected, setStravaConnected] = useState(null);
    const [stravaConnectUrl, setStravaConnectUrl] = useState("");
    const [page, setPage] = useState(1);

    function fetchActivities() {
        return apiFetchJson("/activities?limit=1000")
            .then((response) => {
                const data = Array.isArray(response) ? response : response.data || [];

                const sortedActivities = [...data].sort(
                    (a, b) => new Date(b.start_date_local) - new Date(a.start_date_local)
                );

                setActivities(sortedActivities);
                setPage(1);
            })
            .catch((error) => {
                console.error(error);
                setError("Activities could not be loaded.");
            });
    }

    function fetchStravaStatus() {
        return apiFetchJson("/integrations/strava/status")
            .then((data) => {
                setStravaConnected(Boolean(data.connected));
                setStravaConnectUrl(data.connectUrl || "");
            })
            .catch((err) => {
                console.error(err);
                setStravaConnected(false);
            });
    }

    useEffect(() => {
        Promise.all([fetchActivities(), fetchStravaStatus()]).finally(() => {
            setLoading(false);
        });
    }, []);

    async function handleSync() {
        setSyncing(true);
        setSyncMessage("");
        setError("");

        try {
            const res = await apiFetch("/integrations/strava/sync-activities", {
                method: "POST",
            });

            if (!res.ok) {
                throw new Error("Sync request failed");
            }

            setSyncMessage("Sync started. New activities will appear shortly.");

            // Sync runs in the background on the server, so refresh after a short delay
            setTimeout(() => {
                fetchActivities();
            }, 5000);
        } catch (err) {
            console.error(err);
            setError("Could not start activity sync.");
        } finally {
            setSyncing(false);
        }
    }

    const totalPages = Math.max(1, Math.ceil(activities.length / PAGE_SIZE));
    const paginatedActivities = useMemo(() => {
        const start = (page - 1) * PAGE_SIZE;
        return activities.slice(start, start + PAGE_SIZE);
    }, [activities, page]);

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
                        <SidebarItem text="Roadmap" to="/roadmap" />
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

                    {syncMessage && (
                        <p className="mb-6 rounded-lg bg-green-500/10 border border-green-500/30 px-4 py-3 text-sm text-green-400">
                            {syncMessage}
                        </p>
                    )}

                    {error && (
                        <p className="mb-6 rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-400">
                            {error}
                        </p>
                    )}

                    {!loading && !error && activities.length > 0 && (
                        <StatsOverview activities={activities} />
                    )}

                    <div className="bg-darkSurface rounded-2xl p-8 shadow-lg">
                        <div className="flex justify-between items-center gap-4 flex-wrap mb-2">
                            <h2 className="text-2xl font-semibold">
                                Imported Runs
                            </h2>

                            {stravaConnected === false ? (
                                <a
                                    href={stravaConnectUrl}
                                    className="bg-primary hover:bg-primaryDark px-6 py-3 rounded-lg text-sm font-semibold transition whitespace-nowrap"
                                >
                                    Connect Strava
                                </a>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handleSync}
                                    disabled={syncing || stravaConnected !== true}
                                    className="bg-primary hover:bg-primaryDark disabled:opacity-50 px-6 py-3 rounded-lg text-sm font-semibold transition whitespace-nowrap"
                                >
                                    {syncing ? "Syncing..." : "Sync Activities"}
                                </button>
                            )}
                        </div>

                        <p className="text-gray-400 text-sm mb-6">
                            Your latest imported Strava runs are shown first.
                        </p>

                        {loading && <p className="text-gray-400">Loading activities...</p>}

                        {!loading && activities.length === 0 && (
                            <EmptyState
                                stravaConnected={stravaConnected}
                                stravaConnectUrl={stravaConnectUrl}
                            />
                        )}

                        {!loading && activities.length > 0 && (
                            <>
                                <div className="space-y-5">
                                    {paginatedActivities.map((activity) => (
                                        <ActivityItem
                                            key={activity.id}
                                            activity={activity}
                                        />
                                    ))}
                                </div>

                                {totalPages > 1 && (
                                    <Pagination
                                        page={page}
                                        totalPages={totalPages}
                                        onPageChange={setPage}
                                    />
                                )}
                            </>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}

function EmptyState({ stravaConnected, stravaConnectUrl }) {
    if (stravaConnected === false) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-400 mb-4">
                    Connect your Strava account to import your runs.
                </p>
                <a
                    href={stravaConnectUrl}
                    className="inline-block bg-primary hover:bg-primaryDark px-6 py-3 rounded-lg text-sm font-semibold transition"
                >
                    Connect Strava
                </a>
            </div>
        );
    }

    return (
        <div className="text-center py-12">
            <p className="text-gray-400">
                No activities yet. Click "Sync Activities" to import your runs from Strava.
            </p>
        </div>
    );
}

function Pagination({ page, totalPages, onPageChange }) {
    return (
        <div className="flex justify-between items-center mt-6 pt-6 border-t border-white/5">
            <button
                type="button"
                onClick={() => onPageChange(Math.max(1, page - 1))}
                disabled={page === 1}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-[#111827] border border-white/10 hover:border-primary disabled:opacity-40 disabled:hover:border-white/10 transition"
            >
                Previous
            </button>

            <span className="text-sm text-gray-400">
        Page {page} of {totalPages}
      </span>

            <button
                type="button"
                onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-[#111827] border border-white/10 hover:border-primary disabled:opacity-40 disabled:hover:border-white/10 transition"
            >
                Next
            </button>
        </div>
    );
}

function StatsOverview({ activities }) {
    const totalRuns = activities.length;

    const totalDistance = activities.reduce(
        (sum, a) => sum + (Number(a.distance) || 0),
        0
    );

    const totalMovingTime = activities.reduce(
        (sum, a) => sum + (Number(a.moving_time) || 0),
        0
    );

    const totalElevationGain = activities.reduce(
        (sum, a) => sum + (Number(a.total_elevation_gain) || 0),
        0
    );

    const longestRun = activities.reduce(
        (max, a) => Math.max(max, Number(a.distance) || 0),
        0
    );

    const bestAvgSpeed = activities.reduce(
        (max, a) => Math.max(max, Number(a.average_speed) || 0),
        0
    );

    const bestMaxSpeed = activities.reduce(
        (max, a) => Math.max(max, Number(a.max_speed) || 0),
        0
    );

    const heartrateRuns = activities.filter((a) => a.average_heartrate != null);
    const bestMaxHeartrate = activities.reduce(
        (max, a) => Math.max(max, Number(a.max_heartrate) || 0),
        0
    );
    const avgHeartrate = heartrateRuns.length > 0
        ? heartrateRuns.reduce((sum, a) => sum + Number(a.average_heartrate), 0) / heartrateRuns.length
        : null;

    return (
        <div className="bg-darkSurface rounded-2xl p-8 shadow-lg mb-8">
            <h2 className="text-2xl font-semibold mb-2">
                Overview
            </h2>

            <p className="text-gray-400 text-sm mb-6">
                Stats and personal bests across all imported runs.
            </p>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Total Runs" value={totalRuns} />
                <StatCard label="Total Distance" value={`${formatDistance(totalDistance)} km`} />
                <StatCard label="Total Time" value={formatMovingTime(totalMovingTime)} />
                <StatCard label="Total Elevation" value={`${Math.round(totalElevationGain)} m`} />
                <StatCard label="Longest Run" value={`${formatDistance(longestRun)} km`} />
                <StatCard label="Best Avg Pace" value={`${formatPace(bestAvgSpeed)} /km`} />
                <StatCard label="Best Max Speed" value={`${formatSpeed(bestMaxSpeed)} km/h`} />
                {bestMaxHeartrate > 0 && (
                    <StatCard label="Max Heart Rate" value={`${Math.round(bestMaxHeartrate)} bpm`} />
                )}
                {avgHeartrate != null && (
                    <StatCard label="Avg Heart Rate" value={`${Math.round(avgHeartrate)} bpm`} />
                )}
            </div>
        </div>
    );
}

function StatCard({ label, value }) {
    return (
        <div className="rounded-xl p-5 border bg-[#111827] border-white/10">
            <p className="text-gray-400 text-sm">
                {label}
            </p>
            <p className="text-2xl font-semibold mt-1">
                {value}
            </p>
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
                        {activity.name || `Activity #${activity.id}`}
                    </h3>

                    <p className="text-gray-400 text-sm mt-1">
                        {formatDate(activity.start_date_local)}
                    </p>

                    <p className="text-gray-500 text-xs mt-1">
                        Strava ID: {activity.id}
                    </p>
                </div>

                <a
                    href={`https://www.strava.com/activities/${activity.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs px-3 py-1 rounded-full bg-accent/20 text-accent whitespace-nowrap hover:bg-accent/30 transition"
                >
                    View on Strava ↗
                </a>
            </div>

            <div className="grid md:grid-cols-2 gap-x-8">
                <StatusRow
                    label="Distance"
                    value={`${formatDistance(activity.distance)} km`}
                />

                <StatusRow
                    label="Moving Time"
                    value={formatMovingTime(Number(activity.moving_time) || 0)}
                />

                <StatusRow
                    label="Pace"
                    value={`${formatPace(activity.average_speed)} /km`}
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

                <StatusRow
                    label="Athlete Count"
                    value={activity.athlete_count || "-"}
                />

                {activity.average_cadence != null && (
                    <StatusRow
                        label="Average Cadence"
                        value={`${Math.round(activity.average_cadence)} spm`}
                    />
                )}

                {activity.average_heartrate != null && (
                    <StatusRow
                        label="Average Heart Rate"
                        value={`${Math.round(activity.average_heartrate)} bpm`}
                    />
                )}

                {activity.max_heartrate != null && (
                    <StatusRow
                        label="Max Heart Rate"
                        value={`${Math.round(activity.max_heartrate)} bpm`}
                    />
                )}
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
    return ((Number(metersPerSecond) || 0) * 3.6).toFixed(1);
}

function formatDistance(meters) {
    return ((Number(meters) || 0) / 1000).toFixed(1);
}

// Converts m/s to a min:sec per km pace string, e.g. "5:30"
function formatPace(metersPerSecond) {
    const speed = Number(metersPerSecond) || 0;

    if (speed <= 0) {
        return "-";
    }

    const secondsPerKm = 1000 / speed;
    const minutes = Math.floor(secondsPerKm / 60);
    const seconds = Math.round(secondsPerKm % 60);

    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function formatDate(dateString) {
    if (!dateString) {
        return "-";
    }

    return new Date(dateString).toLocaleDateString("en-US", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}