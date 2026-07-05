import { useEffect, useMemo, useState } from "react";
import { apiFetch, apiFetchJson } from "../utils/api";

const PAGE_SIZE = 10;

export default function Activities() {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [syncing, setSyncing] = useState(false);
    const [syncMessage, setSyncMessage] = useState("");
    const [stravaConnected, setStravaConnected] = useState(null);
    const [stravaConnectUrl, setStravaConnectUrl] = useState("");
    const [page, setPage] = useState(1);
    const [editingActivity, setEditingActivity] = useState(null);
    const [editForm, setEditForm] = useState({
        name: "",
        distanceKm: "",
        movingMinutes: "",
        elevationGain: "",
    });
    const [editError, setEditError] = useState("");

    function fetchActivities({ silent = false } = {}) {
        if (silent) {
            setRefreshing(true);
        }

        return apiFetchJson("/activities?limit=1000")
            .then((response) => {
                const data = response._embedded?.activities ?? [];

                const sortedActivities = [...data].sort(
                    (a, b) => new Date(b.start_date_local) - new Date(a.start_date_local)
                );

                setActivities(sortedActivities);
                if (!silent) {
                    setPage(1);
                }
            })
            .catch((error) => {
                console.error(error);
                if (!silent) {
                    setError("Activities could not be loaded.");
                }
            })
            .finally(() => {
                if (silent) {
                    setRefreshing(false);
                }
            });
    }

    function fetchStravaStatus() {
        return apiFetchJson("/integrations/status")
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
            const res = await apiFetch("/integrations/synchronizations", {
                method: "POST",
            });

            if (!res.ok) {
                throw new Error("Sync request failed");
            }

            setSyncMessage("Sync started. New activities will appear shortly.");

            // sync in backgroun, show spinner + disable sync button
            setRefreshing(true);
            setTimeout(() => {
                fetchActivities({ silent: true });
                setSyncMessage("Sync done. Missing activities? Click the button again.");
                setSyncing(false);
            }, 5000);
        } catch (err) {
            console.error(err);
            setError("Could not start activity sync.");
            setSyncing(false);
        }
    }

    function openEditModal(activity) {
        setEditingActivity(activity);
        setEditForm({
            distanceKm: formatEditableNumber((Number(activity.distance) || 0) / 1000),
            movingMinutes: formatEditableNumber((Number(activity.moving_time) || 0) / 60),
            elevationGain: formatEditableNumber(Number(activity.total_elevation_gain) || 0),
        });
        setEditError("");
    }

    function closeEditModal() {
        setEditingActivity(null);
        setEditError("");
    }

    function handleEditChange(event) {
        const { name, value } = event.target;

        setEditForm((currentForm) => ({
            ...currentForm,
            [name]: value,
        }));
    }

   async function saveActivityChanges(event) {
        event.preventDefault();

        const distanceKm = Number(editForm.distanceKm);
        const movingMinutes = Number(editForm.movingMinutes);
        const elevationGain = Number(editForm.elevationGain);
        const newName = editForm.name?.trim() || editingActivity.name;

        if (
            Number.isNaN(distanceKm) ||
            Number.isNaN(movingMinutes) ||
            Number.isNaN(elevationGain) ||
            distanceKm < 0 ||
            movingMinutes <= 0 ||
            elevationGain < 0
        ) {
            setEditError("Please enter valid values for distance, time and elevation.");
            return;
        }

        const distanceMeters = Math.round(distanceKm * 1000 * 100) / 100;
        const movingTime = Math.round(movingMinutes * 60);
        const averageSpeed = movingTime > 0
            ? Math.round((distanceMeters / movingTime) * 1000) / 1000
            : 0;

        setEditError("");

        try {
            const metricsResponse = await apiFetch(
                `/activities/${editingActivity.id}/metrics`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        distance: distanceMeters,
                        moving_time: movingTime,
                        total_elevation_gain: Math.round(elevationGain * 10) / 10,
                    }),
                }
            );

            if (!metricsResponse.ok) {
                const errorData = await metricsResponse.json().catch(() => ({}));
                throw new Error(errorData.detail || errorData.title || 'Failed to update activity metrics');
            }

            if (newName !== editingActivity.name) {
                const nameResponse = await apiFetch(
                    `/activities/${editingActivity.id}`,
                    {
                        method: 'PATCH', 
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            name: newName,
                        }),
                    }
                );

                if (!nameResponse.ok) {
                    console.warn('Failed to update activity name');
                }
            }

            setActivities((currentActivities) =>
                currentActivities.map((activity) =>
                    activity.id === editingActivity.id
                        ? {
                            ...activity,
                            name: newName,
                            distance: distanceMeters,
                            moving_time: movingTime,
                            total_elevation_gain: Math.round(elevationGain * 10) / 10,
                            average_speed: averageSpeed,
                        }
                        : activity
                )
            );

            closeEditModal();
            setSyncMessage(`Activity "${newName}" updated successfully`);
            setTimeout(() => setSyncMessage(""), 4000);

        } catch (error) {
            console.error('Error updating activity:', error);
            setEditError(`Failed to save changes: ${error.message}`);
            
            setTimeout(() => {
                fetchActivities();
            }, 1000);
        }
    }

    const totalPages = Math.max(1, Math.ceil(activities.length / PAGE_SIZE));
    const paginatedActivities = useMemo(() => {
        const start = (page - 1) * PAGE_SIZE;
        return activities.slice(start, start + PAGE_SIZE);
    }, [activities, page]);

    return (
        <>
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
                        <div className="mb-6 flex items-center gap-3 rounded-lg bg-green-500/10 border border-green-500/30 px-4 py-3 text-sm text-green-400">
                            {refreshing && <Spinner />}
                            <span>{syncMessage}</span>
                        </div>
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
                                            onEdit={openEditModal}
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
            {editingActivity ? (
                <EditActivityModal
                    activity={editingActivity}
                    editForm={editForm}
                    editError={editError}
                    onChange={handleEditChange}
                    onClose={closeEditModal}
                    onSave={saveActivityChanges}
                />
            ) : null}
        </>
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


function ActivityItem({ activity, onEdit }) {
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

                <div className="flex flex-wrap justify-end gap-2">
                    <button
                        type="button"
                        onClick={() => onEdit(activity)}
                        className="text-xs px-3 py-1 rounded-full bg-primary/20 text-primary whitespace-nowrap hover:bg-primary hover:text-white transition"
                    >
                        Edit
                    </button>

                    <a
                        href={`https://www.strava.com/activities/${activity.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs px-3 py-1 rounded-full bg-accent/20 text-accent whitespace-nowrap hover:bg-accent/30 transition"
                    >
                        View on Strava
                    </a>
                </div>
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

function EditActivityModal({
    activity,
    editForm,
    editError,
    onChange,
    onClose,
    onSave,
}) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
            <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-darkSurface p-6 shadow-2xl">
                <div className="flex items-start justify-between gap-4 mb-6">
                    <div>
                        <p className="text-sm text-textSecondary">
                            Edit Activity
                        </p>

                        <h2 className="text-2xl font-semibold mt-1">
                            {activity.name || `Activity #${activity.id}`}
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg px-3 py-2 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition"
                    >
                        Close
                    </button>
                </div>

                <form onSubmit={onSave} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-gray-300">
                            Activity Name
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={editForm.name || activity.name || ''}
                            onChange={onChange}
                            className="mt-2 w-full rounded-xl border border-white/10 bg-[#111827] px-4 py-3 text-white outline-none focus:border-primary"
                            placeholder="Enter activity name"
                        />
                    </div>

                    <FormField
                        label="Distance"
                        unit="km"
                        name="distanceKm"
                        value={editForm.distanceKm}
                        onChange={onChange}
                        step="0.001"
                    />

                    <FormField
                        label="Time"
                        unit="minutes"
                        name="movingMinutes"
                        value={editForm.movingMinutes}
                        onChange={onChange}
                        min="0.1"
                        step="any"
                    />

                    <FormField
                        label="Elevation Gain"
                        unit="m"
                        name="elevationGain"
                        value={editForm.elevationGain}
                        onChange={onChange}
                        step="1"
                    />

                    {editError ? (
                        <p className="rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-300">
                            {editError}
                        </p>
                    ) : null}

                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-gray-300 hover:bg-white/5 hover:text-white transition"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primaryDark transition"
                        >
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function FormField({ label, unit, name, value, onChange, min = "0", step }) {
    return (
        <label className="block">
            <span className="text-sm font-medium text-gray-300">
                {label}
            </span>

            <div className="mt-2 flex overflow-hidden rounded-xl border border-white/10 bg-[#111827] focus-within:border-primary">
                <input
                    type="number"
                    min={min}
                    step={step}
                    name={name}
                    value={value}
                    onChange={onChange}
                    className="w-full bg-transparent px-4 py-3 text-white outline-none"
                />

                <span className="flex items-center border-l border-white/10 px-4 text-sm text-gray-400">
                    {unit}
                </span>
            </div>
        </label>
    );
}

function Spinner() {
    return (
        <svg
            className="h-4 w-4 animate-spin text-green-400"
            viewBox="0 0 24 24"
            fill="none"
        >
            <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
            />
            <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
        </svg>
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
  return ((Number(meters) || 0) / 1000).toFixed(2);
}

function formatEditableNumber(value) {
    return Number(value.toFixed(2)).toString();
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
