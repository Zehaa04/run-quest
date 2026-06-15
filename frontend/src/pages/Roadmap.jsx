import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { apiFetchJson } from "../utils/api";

const CHALLENGES_REQUIRED = 2;

export default function Roadmap() {
    const [roadmap, setRoadmap] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [hasNoCharacter, setHasNoCharacter] = useState(false);
    const [monsterNames, setMonsterNames] = useState({});

    useEffect(() => {
        async function load() {
            try {
                const characters = await apiFetchJson("/characters");
                const active = characters.find((c) => c.active) || characters[0] || null;

                if (!active) {
                    setHasNoCharacter(true);
                    return;
                }

                if (!active?.roadmap?.id) {
                    throw new Error("No roadmap for active character");
                }

                const data = await apiFetchJson(`/roadmaps/${active.roadmap.id}`);
                setRoadmap(data);

                // Lade Monster-Namen für alle Battles
                if (data.battles?.length) {
                    const names = {};
                    const monsterFetches = data.battles
                        .map((b) => b.monster_id)
                        .filter((id, idx, arr) => arr.indexOf(id) === idx) // deduplicate
                        .map((monsterId) =>
                            apiFetchJson(`/monsters/${monsterId}`)
                                .then((m) => {
                                    names[monsterId] = m.name;
                                })
                                .catch(() => {
                                    // Fehler ignorieren, fallback auf ID
                                })
                        );
                    await Promise.allSettled(monsterFetches);
                    setMonsterNames(names);
                }
            } catch (err) {
                console.error(err);
                setError("Roadmap could not be loaded.");
            } finally {
                setLoading(false);
            }
        }

        load();
    }, []);

    const currentBattleId = roadmap?.current_battle?.id;
    const allBattles = [...(roadmap?.battles || [])].sort((a, b) => a.level - b.level);

    const currentIndex = allBattles.findIndex((b) => b.id === currentBattleId);
    const nextBattle = currentIndex !== -1 ? allBattles[currentIndex + 1] : null;
    const currentBattle = currentIndex !== -1 ? allBattles[currentIndex] : null;
    // vergangene Battles: neueste zuerst (direkt vor current → weiter zurück)
    const pastBattles = currentIndex > 0
        ? allBattles.slice(0, currentIndex).reverse()
        : [];

    return (
        <div className="min-h-screen bg-darkBg text-white">
            <div className="flex">
                <aside className="w-64 min-h-screen bg-[#0b1220] border-r border-white/5 p-6 hidden lg:block">
                    <h1 className="text-2xl font-bold text-primary mb-10">
                        RunQuest
                    </h1>

                    <nav className="space-y-2">
                        <SidebarItem text="Dashboard" to="/dashboard" />
                        <SidebarItem text="Activities" to="/activities" />
                        <SidebarItem text="Characters" to="/characters" />
                        <SidebarItem text="Monsters" to="/monsters" />
                        <SidebarItem text="Roadmap" to="/roadmap" active />
                        <SidebarItem text="Challenges" to="/challenges" />
                        <SidebarItem text="Weekly Challenge" to="/weekly-challenge" />
                        <SidebarItem text="Profile" to="/profile" />
                    </nav>
                </aside>

                <main className="flex-1 p-8">
                    <div className="mb-10">
                        <p className="text-textSecondary text-sm">Home / Roadmap</p>
                        <h1 className="text-5xl font-bold mt-2">Roadmap</h1>
                        <p className="text-gray-400 mt-3">
                            Your journey through the levels — defeat each boss to progress.
                        </p>
                    </div>

                    {loading && <p className="text-gray-400">Loading roadmap...</p>}

                    {error && (
                        <p className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-400">
                            {error}
                        </p>
                    )}

                    {!loading && hasNoCharacter && (
                        <div className="bg-darkSurface rounded-2xl p-8 shadow-lg text-center">
                            <h2 className="text-2xl font-semibold mb-2">No Character Yet</h2>
                            <p className="text-gray-400 text-sm mb-6">
                                Create a character to start your roadmap and begin your first battle.
                            </p>
                            <Link
                                to="/characters/new"
                                className="inline-block bg-primary hover:bg-primaryDark px-6 py-3 rounded-lg text-sm font-semibold transition"
                            >
                                Create Character
                            </Link>
                        </div>
                    )}

                    {!loading && !error && !hasNoCharacter && (
                        <div className="bg-darkSurface rounded-2xl p-8 shadow-lg">
                            <h2 className="text-2xl font-semibold mb-2">Battle Path</h2>
                            <p className="text-gray-400 text-sm mb-6">
                                Complete {CHALLENGES_REQUIRED} challenges per battle to unlock the next one.
                            </p>

                            <div className="space-y-4">
                                {/* Nächstes Battle: angedeutet, geblurrt */}
                                {nextBattle ? (
                                    <div className="relative">
                                        <div className="blur-sm opacity-40 pointer-events-none select-none">
                                            <BattleRow battle={nextBattle} isCurrent={false} monsterName={monsterNames[nextBattle.monster_id]} />
                                        </div>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <span className="bg-black/60 text-gray-300 text-xs px-3 py-1 rounded-full border border-white/10">
                                                🔒 Complete current battle to unlock
                                            </span>
                                        </div>
                                    </div>
                                ) : currentBattle && !currentBattle.finished && (
                                    <div className="relative rounded-xl p-5 border border-white/5 bg-[#111827] opacity-40 pointer-events-none select-none blur-sm">
                                        <div className="h-4 w-32 bg-white/10 rounded mb-3" />
                                        <div className="h-3 w-48 bg-white/5 rounded mb-4" />
                                        <div className="w-full bg-gray-800 h-3 rounded-full" />
                                        <div className="absolute inset-0 flex items-center justify-center blur-none">
                                            <span className="bg-black/60 text-gray-300 text-xs px-3 py-1 rounded-full border border-white/10">
                                                🔒 Complete current battle to unlock
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {/* Aktuelles Battle – prominent */}
                                {currentBattle && (
                                    <BattleRow
                                        battle={currentBattle}
                                        isCurrent={true}
                                        monsterName={monsterNames[currentBattle.monster_id]}
                                    />
                                )}

                                {/* Vergangene Battles: neueste zuerst */}
                                {pastBattles.map((battle) => (
                                    <BattleRow
                                        key={battle.id}
                                        battle={battle}
                                        isCurrent={false}
                                        monsterName={monsterNames[battle.monster_id]}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}

function BattleRow({ battle, isCurrent, monsterName }) {
    const completedChallenges = battle.challenges?.filter((c) => c.finished).length || 0;
    const progression = battle.progression || 0;
    const totalDistance = battle.total_distance || 0;
    const mobReached = progression >= totalDistance;

    let statusLabel = "Locked";
    let statusClasses = "bg-gray-700 text-gray-400";

    if (battle.finished) {
        statusLabel = "Completed";
        statusClasses = "bg-green-500/20 text-green-400";
    } else if (isCurrent) {
        statusLabel = mobReached ? "Boss Fight" : "Travelling";
        statusClasses = "bg-primary/20 text-primary";
    }

    return (
        <div
            className={`rounded-xl p-5 border transition ${
                battle.finished
                    ? "bg-green-500/10 border-green-500/40"
                    : isCurrent
                        ? "bg-[#111827] border-primary"
                        : "bg-[#111827] border-white/10"
            }`}
        >
            <div className="flex justify-between items-start gap-4 mb-3">
                <div>
                    <h3 className="text-lg font-semibold">
                        Level {battle.level} · {monsterName || battle.monster_id}
                    </h3>
                    <p className="text-gray-400 text-sm mt-1">{battle.description}</p>
                </div>

                <span className={`text-xs px-3 py-1 rounded-full whitespace-nowrap ${statusClasses}`}>
                    {statusLabel}
                </span>
            </div>

            {/* Travel progress */}
            <div className="flex justify-between mb-1 text-sm text-gray-300">
                <span>Travel to Boss</span>
                <span>
                    {(Math.min(progression, totalDistance) / 1000).toFixed(1)} / {(totalDistance / 1000).toFixed(1)} km
                </span>
            </div>

            <div className={`w-full bg-gray-700 h-2 rounded-full overflow-hidden ${mobReached ? "mb-4" : "mb-3"}`}>
                <div
                    className={`h-2 rounded-full transition-all duration-500 ${mobReached ? "bg-green-500" : "bg-yellow-500"}`}
                    style={{ width: `${Math.min((progression / totalDistance) * 100, 100)}%` }}
                />
            </div>

            {/* Challenge progress – only once mob is reached */}
            {mobReached && (
                <>
                    <div className="flex justify-between mb-1 text-sm text-gray-300">
                        <span>Challenges</span>
                        <span>
                            {Math.min(completedChallenges, CHALLENGES_REQUIRED)} / {CHALLENGES_REQUIRED}
                            {completedChallenges > CHALLENGES_REQUIRED && (
                                <span className="text-gray-500 ml-1">({completedChallenges} total)</span>
                            )}
                        </span>
                    </div>

                    <div className="flex gap-1 mb-3">
                        {[0, 1].map((i) => (
                            <div key={i} className="flex-1 bg-gray-700 h-2 rounded-full overflow-hidden">
                                <div
                                    className={`h-2 rounded-full transition-all duration-500 ${
                                        battle.finished || completedChallenges > i
                                            ? "bg-green-500"
                                            : "bg-primary"
                                    }`}
                                    style={{ width: completedChallenges > i ? "100%" : "0%" }}
                                />
                            </div>
                        ))}
                    </div>
                </>
            )}

            <div className="flex justify-between items-center text-sm text-gray-400">
                <span>{isCurrent && !mobReached && `${((totalDistance - progression) / 1000).toFixed(1)} km to mob`}</span>
                {isCurrent && mobReached && (
                    <Link to="/challenges" className="text-primary hover:underline font-medium">
                        View Challenges →
                    </Link>
                )}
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