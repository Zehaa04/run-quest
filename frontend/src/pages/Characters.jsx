import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetchJson } from "../utils/api";

// Lädt alle Charakter-Sprites, key = Dateiname (z.B. "male_human_fighter.png")
const characterImageModules = import.meta.glob("../assets/characters/*.png", {
    eager: true,
    import: "default",
});
const characterImages = Object.fromEntries(
    Object.entries(characterImageModules).map(([path, src]) => [
        path.split("/").pop(),
        src,
    ])
);

export default function Characters() {
    const [characters, setCharacters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        apiFetchJson("/characters")
            .then((data) => {
                setCharacters(data);
            })
            .catch((err) => {
                console.error(err);
                setError("Charaktere konnten nicht geladen werden.");
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    const activeCharacter = characters.find((c) => c.active);
    const inactiveCharacters = characters.filter((c) => !c.active);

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
                        <SidebarItem text="Characters" to="/characters" active />
                        <SidebarItem text="Monsters" to="/monsters" />
                        <SidebarItem text="Roadmap" to="/roadmap" />
                        <SidebarItem text="Challenges" to="/challenges" />
                        <SidebarItem text="Weekly Challenge" to="/weekly-challenge" />
                        <SidebarItem text="Profile" to="/profile" />
                    </nav>
                </aside>

                <main className="flex-1 p-8">
                    <div className="flex justify-between items-start mb-10">
                        <div>
                            <p className="text-textSecondary text-sm">
                                Home / Characters
                            </p>
                            <h1 className="text-5xl font-bold mt-2">
                                Characters
                            </h1>
                        </div>

                        <Link
                            to="/characters/new"
                            className="bg-primary hover:bg-primaryDark px-4 py-2 rounded-lg text-sm font-medium transition"
                        >
                            Create Character
                        </Link>
                    </div>

                    {loading && <p className="text-gray-400">Loading characters...</p>}
                    {error && <p className="text-red-400">{error}</p>}

                    {!loading && !error && (
                        <>
                            {activeCharacter ? (
                                <div className="mb-10">
                                    <h2 className="text-accent font-semibold mb-4 uppercase tracking-wide">
                                        Active Character
                                    </h2>
                                    <ActiveCharacterCard character={activeCharacter} />
                                </div>
                            ) : (
                                <p className="text-gray-400 mb-10">
                                    No active character yet.
                                </p>
                            )}

                            {inactiveCharacters.length > 0 && (
                                <div>
                                    <h2 className="text-accent font-semibold mb-4 uppercase tracking-wide">
                                        Other Characters
                                    </h2>
                                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {inactiveCharacters.map((character) => (
                                            <CharacterCard
                                                key={character.id}
                                                character={character}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </main>
            </div>
        </div>
    );
}

function ActiveCharacterCard({ character }) {
    return (
        <div className="bg-darkSurface rounded-2xl p-8 shadow-lg grid lg:grid-cols-3 gap-6 items-center">
            <div className="lg:col-span-2">
                <h3 className="text-4xl font-bold uppercase">
                    {character.name}
                </h3>
                <p className="text-accent text-lg mt-2">
                    {character.race} · {character.class}
                </p>
                {character.roadmap_level != null && (
                    <p className="text-gray-400 text-sm mt-2">
                        Roadmap Level {character.roadmap_level}
                    </p>
                )}

                <Link
                    to={`/characters/${character.id}`}
                    className="inline-block mt-6 bg-primary hover:bg-primaryDark px-4 py-2 rounded-lg text-sm font-medium transition"
                >
                    View Details
                </Link>
            </div>

            <img
                src={characterImages[character.image]}
                alt={character.name}
                className="w-full aspect-square object-cover rounded-xl border border-white/10"
            />
        </div>
    );
}

function CharacterCard({ character }) {
    return (
        <div className="bg-darkSurface rounded-2xl p-6 shadow-lg">
            <img
                src={characterImages[character.image]}
                alt={character.name}
                className="w-full aspect-square object-cover rounded-xl border border-white/10 mb-4"
            />

            <h3 className="text-xl font-semibold uppercase">
                {character.name}
            </h3>
            <p className="text-gray-400 text-sm mt-1">
                {character.race} · {character.class}
            </p>
            {character.roadmap_level != null && (
                <p className="text-gray-400 text-sm mb-4">
                    Roadmap Level {character.roadmap_level}
                </p>
            )}

            <Link
                to={`/characters/${character.id}`}
                className="block text-center bg-primary hover:bg-primaryDark px-4 py-2 rounded-lg text-sm font-medium transition mt-4"
            >
                View Details
            </Link>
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