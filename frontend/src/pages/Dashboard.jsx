import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { apiFetchJson } from "../utils/api";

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

export default function Dashboard() {
  const [character, setCharacter] = useState(null);
  const [battle, setBattle] = useState(null);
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

        setCharacter(active);

        if (active.roadmap?.id) {
          const roadmap = await apiFetchJson(`/roadmaps/${active.roadmap.id}`);
          setBattle(roadmap.current_battle || null);
        }
      } catch (err) {
        console.error(err);
        setError("Dashboard data could not be loaded.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const completedChallenges =
      battle?.challenges?.filter((c) => c.finished).length || 0;

  const totalChallenges =
      battle?.challenges?.length || 0;

  return (
      <div className="min-h-screen bg-darkBg text-white">
        <div className="flex">
          <aside className="w-64 min-h-screen bg-[#0b1220] border-r border-white/5 p-6 hidden lg:block">
            <h1 className="text-2xl font-bold text-primary mb-10">
              RunQuest
            </h1>

            <nav className="space-y-2">
              <SidebarItem text="Dashboard" to="/dashboard" active />
              <SidebarItem text="Activities" to="/activities" />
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
                Home / Dashboard
              </p>

              <h1 className="text-5xl font-bold mt-2">
                Dashboard
              </h1>

              <p className="text-gray-400 mt-3">
                Overview of your current RunQuest progress.
              </p>
            </div>

            {loading && <p className="text-gray-400">Loading dashboard...</p>}

            {error && (
                <p className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-400 mb-6">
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

            {!loading && !hasNoCharacter && !error && (
                <>
                  <div className="grid lg:grid-cols-2 gap-6 mb-8">
                    <CharacterCard character={character} />

                    <StatusCard
                        title="Current Battle"
                        value={battle ? `Level ${battle.level} · ${battle.monster_id}` : "No active battle"}
                        text={battle?.description || "Your roadmap has no active battle yet."}
                    />
                  </div>

                  <div className="grid lg:grid-cols-3 gap-6">
                    <DashboardCard
                        to="/characters"
                        title="Characters"
                        text="View your current character and prepare your hero."
                    />

                    <DashboardCard
                        to="/roadmap"
                        title="Roadmap"
                        text="See your journey through all levels and bosses."
                    />

                    <DashboardCard
                        to="/challenges"
                        title="Challenges"
                        text={`${completedChallenges} of ${totalChallenges} challenges completed for this battle.`}
                    />
                  </div>
                </>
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
              active
                  ? "bg-primary text-white"
                  : "text-gray-300 hover:bg-white/5 hover:text-white"
          }`}
      >
        {text}
      </Link>
  );
}

function StatusCard({ title, value, text }) {
  return (
      <div className="bg-darkSurface rounded-2xl p-6 shadow-lg border border-white/5">
        <p className="text-textSecondary text-sm mb-3">
          {title}
        </p>

        <h2 className="text-2xl font-semibold capitalize">
          {value}
        </h2>

        <p className="text-gray-400 text-sm mt-3">
          {text}
        </p>
      </div>
  );
}

function CharacterCard({ character }) {
  const image = character?.image && characterImages[character.image];

  return (
      <Link to="/characters">
        <div className="bg-darkSurface rounded-2xl p-6 shadow-lg border border-white/5 hover:border-primary transition h-full flex gap-5 items-center">
          {image && (
              <img
                  src={image}
                  alt={character.name}
                  className="w-24 h-24 object-cover rounded-xl border border-white/10 flex-shrink-0"
              />
          )}

          <div>
            <p className="text-textSecondary text-sm mb-1">
              Current Character
            </p>

            <h2 className="text-2xl font-semibold">
              {character?.name}
            </h2>

            <p className="text-gray-400 text-sm mt-2">
              {character?.race} · {character?.class}
            </p>
          </div>
        </div>
      </Link>
  );
}

function DashboardCard({ to, title, text }) {
  return (
      <Link to={to}>
        <div className="bg-darkSurface rounded-2xl p-6 shadow-lg border border-white/5 hover:border-primary hover:scale-[1.02] transition h-full">
          <h2 className="text-2xl font-semibold mb-3">
            {title}
          </h2>

          <p className="text-gray-400 text-sm">
            {text}
          </p>
        </div>
      </Link>
  );
}