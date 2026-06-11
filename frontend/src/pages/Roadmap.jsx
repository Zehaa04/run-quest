import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { apiFetchJson } from "../utils/api";

export default function Roadmap() {
    const [roadmap, setRoadmap] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [hasNoCharacter, setHasNoCharacter] = useState(false);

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
            } catch (err) {
                console.error(err);
                setError("Roadmap could not be loaded.");
            } finally {
                setLoading(false);
            }
        }

        load();
    }, []);

    const battles = [...(roadmap?.battles || [])].sort((a, b) => a.level - b.level);
    const currentBattleId = roadmap?.current_battle?.id;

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
                        <p className="text-textSecondary text-sm">
                            Home / Roadmap
                        </p>

                        <h1 className="text-5xl font-bold mt-2">
                            Roadmap
                        </h1>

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
                            <h2 className="text-2xl font-semibold mb-2">
                                No Character Yet
                            </h2>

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
                            <h2 className="text-2xl font-semibold mb-2">
                                Battle Path
                            </h2>

                            <p className="text-gray-400 text-sm mb-6">
                                Each level has its own boss and challenges. Complete the current battle to unlock the next one.
                            </p>

                            <div className="space-y-4">
                                {battles.map((battle) => (
                                    <BattleRow
                                        key={battle.id}
                                        battle={battle}
                                        isCurrent={battle.id === currentBattleId}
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

function BattleRow({ battle, isCurrent }) {
    const completedChallenges = battle.challenges?.filter((c) => c.finished).length || 0;
    const totalChallenges = battle.challenges?.length || 0;

    let statusLabel = "Locked";
    let statusClasses = "bg-gray-700 text-gray-400";

    if (battle.finished) {
        statusLabel = "Completed";
        statusClasses = "bg-green-500/20 text-green-400";
    } else if (isCurrent) {
        statusLabel = "In Progress";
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
                        Level {battle.level} · {battle.monster_id}
                    </h3>

                    <p className="text-gray-400 text-sm mt-1">
                        {battle.description}
                    </p>
                </div>

                <span className={`text-xs px-3 py-1 rounded-full whitespace-nowrap ${statusClasses}`}>
          {statusLabel}
        </span>
            </div>

            <div className="flex justify-between mb-2 text-sm text-gray-300">
                <span>Challenges Completed</span>
                <span>{completedChallenges} / {totalChallenges}</span>
            </div>

            <div className="w-full bg-gray-700 h-3 rounded-full overflow-hidden mb-3">
                <div
                    className={`h-3 rounded-full ${battle.finished ? "bg-green-500" : "bg-primary"}`}
                    style={{
                        width: totalChallenges > 0
                            ? `${Math.min((completedChallenges / totalChallenges) * 100, 100)}%`
                            : "0%",
                    }}
                ></div>
            </div>

            <div className="flex justify-between items-center text-sm text-gray-400">
        <span>
          Distance: {(battle.total_distance || 0).toFixed(1)} km
        </span>

                {isCurrent && (
                    <Link
                        to="/challenges"
                        className="text-primary hover:underline font-medium"
                    >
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