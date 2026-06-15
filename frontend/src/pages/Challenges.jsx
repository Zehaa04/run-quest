import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { apiFetchJson } from "../utils/api";

const CHALLENGES_REQUIRED = 2;

export default function Challenges() {
    const [battle, setBattle] = useState(null);
    const [monster, setMonster] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [checkableMap, setCheckableMap] = useState({});
    const [finishingBattle, setFinishingBattle] = useState(false);
    const [battleResult, setBattleResult] = useState(null);

    useEffect(() => {
        async function load() {
            try {
                const characters = await apiFetchJson("/characters");
                const active = characters.find((c) => c.active) || characters[0] || null;

                if (!active?.roadmap?.id) {
                    throw new Error("No roadmap for active character");
                }

                const roadmap = await apiFetchJson(`/roadmaps/${active.roadmap.id}`);
                const currentBattle = roadmap.current_battle || null;
                setBattle(currentBattle);

                if (currentBattle?.monster_id) {
                    try {
                        const monsterData = await apiFetchJson(`/monsters/${currentBattle.monster_id}`);
                        setMonster(monsterData);
                    } catch (monsterErr) {
                        console.warn("Could not fetch monster details:", monsterErr);
                    }
                }

                if (currentBattle?.challenges?.length) {
                    const results = await Promise.allSettled(
                        currentBattle.challenges.map((c) =>
                            apiFetchJson(`/challenges/${c.id}/check`)
                        )
                    );
                    const map = {};
                    currentBattle.challenges.forEach((c, i) => {
                        if (results[i].status === "fulfilled") {
                            map[c.id] = results[i].value;
                        } else {
                            map[c.id] = { canComplete: false };
                        }
                    });
                    setCheckableMap(map);
                }
            } catch (err) {
                console.error(err);
                setError("Challenges could not be loaded.");
            } finally {
                setLoading(false);
            }
        }

        load();
    }, []);

    function handleChallengeFinished(updatedChallenge) {
        setBattle((prev) => ({
            ...prev,
            challenges: prev.challenges.map((c) =>
                c.id === updatedChallenge.id ? updatedChallenge : c
            ),
        }));
        setCheckableMap((prev) => ({
            ...prev,
            [updatedChallenge.id]: { canComplete: false },
        }));
    }

    async function handleFinishBattle() {
        setFinishingBattle(true);
        try {
            const result = await apiFetchJson(`/battles/${battle.id}/finish`, {
                method: "PATCH",
            });
            setBattleResult(result);
            setBattle((prev) => ({ ...prev, finished: true }));
        } catch (err) {
            console.error(err);
        } finally {
            setFinishingBattle(false);
        }
    }

    const challenges = battle?.challenges || [];
    const completedCount = challenges.filter((c) => c.finished).length;
    const totalCount = challenges.length;
    const progression = battle?.progression || 0;
    const totalDistance = battle?.total_distance || 0;
    const mobReached = progression >= totalDistance;
    const canFinishBattle = !battle?.finished && completedCount >= CHALLENGES_REQUIRED && mobReached;

    return (
        <div className="min-h-screen bg-darkBg text-white">
            <div className="flex">
                <aside className="w-64 min-h-screen bg-[#0b1220] border-r border-white/5 p-6 hidden lg:block">
                    <h1 className="text-2xl font-bold text-primary mb-10">RunQuest</h1>
                    <nav className="space-y-2">
                        <SidebarItem text="Dashboard" to="/dashboard" />
                        <SidebarItem text="Activities" to="/activities" />
                        <SidebarItem text="Characters" to="/characters" />
                        <SidebarItem text="Monsters" to="/monsters" />
                        <SidebarItem text="Roadmap" to="/roadmap" />
                        <SidebarItem text="Challenges" to="/challenges" active />
                        <SidebarItem text="Weekly Challenge" to="/weekly-challenge" />
                        <SidebarItem text="Profile" to="/profile" />
                    </nav>
                </aside>

                <main className="flex-1 p-8">
                    <div className="flex justify-between items-start mb-10">
                        <div>
                            <p className="text-textSecondary text-sm">Home / Challenges</p>
                            <h1 className="text-5xl font-bold mt-2">Challenges</h1>
                            {battle && (
                                <p className="text-gray-400 mt-3">
                                    Level {battle.level} · {battle.description}
                                </p>
                            )}
                        </div>
                    </div>

                    {loading && <p className="text-gray-400">Loading challenges...</p>}
                    {error && <p className="text-red-400">{error}</p>}

                    {battleResult && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
                            <div className="bg-darkSurface rounded-2xl p-10 shadow-2xl text-center max-w-md mx-4 border border-primary/30">
                                <div className="text-6xl mb-4 animate-bounce">⚔️</div>
                                <h2 className="text-3xl font-bold text-primary mb-2">Boss Defeated!</h2>
                                <p className="text-gray-300 mb-6">{battleResult.message}</p>
                                {battleResult.nextBattle && (
                                    <p className="text-gray-400 text-sm mb-6">
                                        Next up: <span className="text-white font-medium">Level {battleResult.nextBattle.level}</span> — {battleResult.nextBattle.description}
                                    </p>
                                )}
                                <div className="flex gap-3 justify-center">
                                    <Link
                                        to="/roadmap"
                                        className="bg-primary text-white px-6 py-3 rounded-lg text-sm font-semibold hover:bg-primary/80 transition"
                                    >
                                        View Roadmap
                                    </Link>
                                    <button
                                        onClick={() => { setBattleResult(null); window.location.reload(); }}
                                        className="bg-white/10 text-white px-6 py-3 rounded-lg text-sm font-semibold hover:bg-white/20 transition"
                                    >
                                        Continue
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {!loading && !error && battle && (
                        <div className="grid lg:grid-cols-3 gap-6 mb-6">
                            <div className="lg:col-span-2 bg-darkSurface rounded-2xl p-8 shadow-lg">
                                <h2 className="text-2xl font-semibold mb-2">Level Challenges</h2>
                                <p className="text-gray-400 text-sm mb-6">
                                    Complete {CHALLENGES_REQUIRED} of {totalCount} challenges to defeat the boss.
                                </p>

                                <div className="mb-6 p-4 rounded-xl bg-[#111827] border border-white/10">
                                    <div className="flex justify-between items-center mb-2 text-sm">
                    <span className="text-gray-300 font-medium">
                      {mobReached ? "🗡️ Mob reached — challenges unlocked!" : "🏃 Running to the mob..."}
                    </span>
                                        <span className="text-gray-400">
                      {(progression / 1000).toFixed(2)} / {(totalDistance / 1000).toFixed(2)} km
                    </span>
                                    </div>
                                    <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
                                        <div
                                            className={`h-2 rounded-full transition-all duration-500 ${mobReached ? "bg-green-500" : "bg-yellow-500"}`}
                                            style={{ width: `${Math.min((progression / totalDistance) * 100, 100)}%` }}
                                        />
                                    </div>
                                    {!mobReached && (
                                        <p className="text-yellow-500/70 text-xs mt-2">
                                            {((totalDistance - progression) / 1000).toFixed(2)} km remaining before challenges unlock
                                        </p>
                                    )}
                                </div>

                                <div className={`space-y-5 ${!mobReached ? "opacity-50 pointer-events-none select-none" : ""}`}>
                                    {challenges.map((challenge) => (
                                        <ChallengeItem
                                            key={challenge.id}
                                            challenge={challenge}
                                            canComplete={checkableMap[challenge.id]?.canComplete}
                                            onFinished={handleChallengeFinished}
                                        />
                                    ))}
                                    {!mobReached && (
                                        <div className="text-center text-gray-500 text-sm py-4">
                                            🔒 Run to the mob to unlock challenges
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="bg-darkSurface rounded-2xl p-6 shadow-lg">
                                    <h2 className="text-2xl font-semibold mb-4">Boss</h2>

                                    <div className="relative w-full h-64 rounded-xl border border-white/10 mb-5 bg-[#111827] overflow-hidden">
                                        <div className="absolute inset-0 animate-pulse bg-white/5" id={`skeleton-${battle.monster_id}`} />
                                        <img
                                            src={`https://www.dnd5eapi.co${monster?.image}`}
                                            alt={monster?.name || battle.monster_id}
                                            className="w-full h-full object-contain"
                                            onLoad={() => {
                                                const skeleton = document.getElementById(`skeleton-${battle.monster_id}`);
                                                if (skeleton) skeleton.style.display = "none";
                                            }}
                                            onError={(e) => {
                                                e.target.style.display = "none";
                                                const skeleton = document.getElementById(`skeleton-${battle.monster_id}`);
                                                if (skeleton) skeleton.innerHTML = '<p class="text-gray-500 text-sm flex items-center justify-center h-full">No image available</p>';
                                            }}
                                        />
                                    </div>

                                    <h3 className="text-xl font-semibold capitalize">
                                        {monster?.name || battle.monster_id}
                                    </h3>

                                    <p className="text-gray-300 text-sm mt-2 mb-5">
                                        The boss takes damage when level challenges are completed.
                                    </p>

                                    <div className="flex justify-between mb-2 text-sm text-gray-300">
                                        <span>Boss Damage</span>
                                        <span>{Math.min(completedCount, CHALLENGES_REQUIRED)} / {CHALLENGES_REQUIRED}</span>
                                    </div>

                                    <div className="w-full bg-gray-700 h-3 rounded-full overflow-hidden mb-4">
                                        <div
                                            className={`h-3 rounded-full transition-all duration-500 ${battle.finished ? "bg-green-500" : "bg-primary"}`}
                                            style={{ width: `${Math.min((completedCount / CHALLENGES_REQUIRED) * 100, 100)}%` }}
                                        />
                                    </div>

                                    <p className="text-gray-400 text-sm mb-5">
                                        {battle.finished
                                            ? "Boss defeated!"
                                            : !mobReached
                                                ? "Run to the mob before you can fight!"
                                                : canFinishBattle
                                                    ? "All required challenges completed. Ready to finish the battle!"
                                                    : "Complete more challenges to defeat this boss."}
                                    </p>

                                    {!battle.finished && (
                                        <button
                                            type="button"
                                            onClick={handleFinishBattle}
                                            disabled={!canFinishBattle || finishingBattle}
                                            className={`w-full py-3 rounded-xl text-sm font-bold transition ${
                                                canFinishBattle
                                                    ? "bg-primary text-white hover:bg-primary/80 animate-pulse hover:animate-none"
                                                    : "bg-gray-700 text-gray-500 cursor-not-allowed"
                                            } disabled:opacity-50`}
                                        >
                                            {finishingBattle
                                                ? "Finishing battle..."
                                                : canFinishBattle
                                                    ? "⚔️ Defeat the Boss!"
                                                    : !mobReached
                                                        ? `🏃 ${((totalDistance - progression) / 1000).toFixed(2)} km to mob`
                                                        : `${completedCount} / ${CHALLENGES_REQUIRED} challenges needed`}
                                        </button>
                                    )}

                                    {battle.finished && (
                                        <div className="w-full py-3 rounded-xl text-sm font-bold text-center bg-green-500/20 text-green-400">
                                            ✓ Boss defeated
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {!loading && !error && !battle && (
                        <p className="text-gray-400">No active battle found.</p>
                    )}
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
                active ? "bg-primary text-white" : "text-gray-300 hover:bg-white/5 hover:text-white"
            }`}
        >
            {text}
        </Link>
    );
}

function ChallengeItem({ challenge, canComplete, onFinished }) {
    const [finishing, setFinishing] = useState(false);
    const [finishError, setFinishError] = useState("");
    const completed = challenge.finished;

    async function handleFinish() {
        setFinishing(true);
        setFinishError("");
        try {
            const updated = await apiFetchJson(`/challenges/${challenge.id}/complete`, {
                method: "POST",
            });
            onFinished(updated);
        } catch (err) {
            setFinishError(err?.message || "Could not complete challenge.");
        } finally {
            setFinishing(false);
        }
    }

    return (
        <div
            className={`rounded-xl p-5 border transition ${
                completed
                    ? "bg-green-500/10 border-green-500/40"
                    : "bg-[#111827] border-white/10 hover:border-primary"
            }`}
        >
            <div className="flex justify-between items-start gap-4 mb-4">
                <div>
                    <h3 className="text-lg font-semibold capitalize">{challenge.category}</h3>
                    <p className="text-gray-400 text-sm mt-1">{challenge.description}</p>
                    <ChallengeTargets challenge={challenge} />

                    {completed && challenge.used_activity_name && (
                        <p className="text-green-400/70 text-xs mt-2">
                            Completed with: {challenge.used_activity_name}
                            {challenge.used_activity_date && (
                                <> · {new Date(challenge.used_activity_date).toLocaleDateString()}</>
                            )}
                        </p>
                    )}

                    {!completed && canComplete === false && (
                        <p className="text-gray-500 text-xs mt-2">⚠ No matching activity found</p>
                    )}
                </div>

                <span
                    className={`text-xs px-3 py-1 rounded-full whitespace-nowrap ${
                        completed
                            ? "bg-green-500/20 text-green-400"
                            : canComplete
                                ? "bg-accent/20 text-accent"
                                : "bg-gray-700/50 text-gray-500"
                    }`}
                >
          {completed ? "Completed" : canComplete ? "Ready" : "Waiting"}
        </span>
            </div>

            {finishError && <p className="text-red-400 text-xs mb-3">{finishError}</p>}

            <div className="flex justify-end">
                {completed ? (
                    <button
                        type="button"
                        disabled
                        className="bg-green-500/20 text-green-400 px-4 py-2 rounded-lg text-sm font-medium cursor-default"
                    >
                        Completed
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={handleFinish}
                        disabled={!canComplete || finishing}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                            canComplete
                                ? "bg-primary text-white hover:bg-primary/80"
                                : "bg-gray-700 text-gray-500 cursor-not-allowed"
                        } disabled:opacity-50`}
                    >
                        {finishing ? "Checking..." : canComplete ? "Complete Challenge" : "No matching activity"}
                    </button>
                )}
            </div>
        </div>
    );
}

function ChallengeTargets({ challenge }) {
    const targets = [];

    if (challenge.distance != null) targets.push(`${(challenge.distance / 1000).toFixed(1)} km`);
    if (challenge.moving_time != null) {
        const hours = Math.floor(challenge.moving_time / 3600);
        const minutes = Math.floor((challenge.moving_time % 3600) / 60);
        targets.push(`${hours}h ${minutes}min`);
    }
    if (challenge.total_elevation_gain != null) targets.push(`${challenge.total_elevation_gain} m elevation`);
    if (challenge.start_date_local != null) targets.push(`before ${challenge.start_date_local}`);
    if (challenge.average_heartrate != null) targets.push(`avg HR ${Math.round(challenge.average_heartrate)} bpm`);

    if (targets.length === 0) return null;

    return <p className="text-gray-500 text-xs mt-2">Target: {targets.join(" · ")}</p>;
}