import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import {apiFetchJson, publicFetch} from "../utils/api";
import { API_BASE_URL } from "../config";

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
                const dataCharacters = await apiFetchJson("/characters");
                const characters = dataCharacters._embedded?.characters ?? [];
                const active = characters.find((c) => c.active) || characters[0] || null;

                if (!active) {
                    setHasNoCharacter(true);
                    return;
                }

                if (!active?.roadmap?.id) {
                    console.warn(`Character ${active.id || ''} has no active roadmap.`);
                    setRoadmap(null);
                    return;
                }

                const data = await apiFetchJson(`/roadmaps/${active.roadmap.id}`);
                setRoadmap(data);

                if (data.battles?.length) {
                    const names = {};
                    const monsterFetches = data.battles
                        .map((b) => b.monster_id)
                        .filter((id, idx, arr) => arr.indexOf(id) === idx)
                        .map((monsterId) =>
                            publicFetch(`/monsters/${monsterId}`)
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
                console.error("Failed to load roadmap data:", err);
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

    const pastBattles = currentIndex > 0
        ? allBattles.slice(0, currentIndex).reverse()
        : [];

    return (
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
                        Finish {CHALLENGES_REQUIRED} challenges per battle to unlock the next one.
                    </p>

                    <div className="space-y-4">
                        {nextBattle ? (
                            <div className="relative">
                                <div className="blur-sm opacity-40 pointer-events-none select-none">
                                    <BattleRow battle={nextBattle} isCurrent={false} monsterName={monsterNames[nextBattle.monster_id]} />
                                </div>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="bg-black/60 text-gray-300 text-xs px-3 py-1 rounded-full border border-white/10">
                                        🔒 Finish current battle to unlock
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
                                        🔒 Finish current battle to unlock
                                    </span>
                                </div>
                            </div>
                        )}

                        {currentBattle && (
                            <BattleRow
                                battle={currentBattle}
                                isCurrent={true}
                                monsterName={monsterNames[currentBattle.monster_id]}
                            />
                        )}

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
    );
}

function BattleRow({ battle, isCurrent, monsterName }) {
    const finishedChallenges = battle.challenges?.filter((c) => c.finished).length || 0;
    const progression = battle.progression || 0;
    const totalDistance = battle.total_distance || 0;
    const mobReached = progression >= totalDistance;
    const [showMonster, setShowMonster] = useState(false);

    let statusLabel = "Locked";
    let statusClasses = "bg-gray-700 text-gray-400";

    if (battle.finished) {
        statusLabel = "Finished";
        statusClasses = "bg-green-500/20 text-green-400";
    } else if (isCurrent) {
        statusLabel = mobReached ? "Boss Fight" : "Travelling";
        statusClasses = "bg-primary/20 text-primary";
    }

    if (battle.finished) {
        return (
            <>
                {showMonster && (
                    <div
                        className="fixed inset-0 bg-black/80 z-50 flex flex-col items-center justify-center gap-4"
                        onClick={() => setShowMonster(false)}
                    >
                        <p className="text-gray-400 text-sm">{monsterName || battle.monster_id}</p>
                        <img
                            src={`${API_BASE_URL}/monsters/${battle.monster_id}/image`}
                            alt={monsterName || battle.monster_id}
                            className="max-w-md max-h-[70vh] object-contain rounded-xl"
                        />
                        <p className="text-gray-500 text-xs">Click anywhere to close</p>
                    </div>
                )}
                <div className="rounded-xl border border-green-500/40 bg-green-500/10 overflow-hidden flex items-center px-5 h-24 gap-5">
                    <div className="text-2xl">⚔️</div>
                    <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold truncate">
                            Level {battle.level} · {monsterName || battle.monster_id}
                        </h3>
                        <p className="text-gray-400 text-xs mt-1">
                            {(totalDistance / 1000).toFixed(1)} km · {finishedChallenges} challenges completed
                        </p>
                    </div>
                    <button
                        onClick={() => setShowMonster(true)}
                        className="flex-shrink-0 w-16 h-16 rounded-xl border border-white/10 bg-black/20 overflow-hidden hover:border-green-500/50 transition group relative"
                    >
                        <img
                            src={`${API_BASE_URL}/monsters/${battle.monster_id}/image`}
                            alt={monsterName || battle.monster_id}
                            className="w-full h-full object-contain grayscale opacity-60 group-hover:opacity-90 group-hover:grayscale-0 transition"
                            onError={(e) => { e.target.parentElement.style.display = "none"; }}
                        />
                    </button>
                    <span className={`text-xs px-3 py-1 rounded-full whitespace-nowrap ${statusClasses}`}>
                    {statusLabel}
                </span>
                </div>
            </>
        );
    }

    return (
        <div className={`rounded-xl p-5 border transition ${
            isCurrent ? "bg-[#111827] border-primary" : "bg-[#111827] border-white/10"
        }`}>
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

            {mobReached && (
                <>
                    <div className="flex justify-between mb-1 text-sm text-gray-300">
                        <span>Challenges</span>
                        <span>{Math.min(finishedChallenges, CHALLENGES_REQUIRED)} / {CHALLENGES_REQUIRED}</span>
                    </div>
                    <div className="flex gap-1 mb-3">
                        {[0, 1].map((i) => (
                            <div key={i} className="flex-1 bg-gray-700 h-2 rounded-full overflow-hidden">
                                <div
                                    className={`h-2 rounded-full transition-all duration-500 ${finishedChallenges > i ? "bg-green-500" : "bg-primary"}`}
                                    style={{ width: finishedChallenges > i ? "100%" : "0%" }}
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