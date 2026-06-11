import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { API_URL } from "../config";

export default function Page() {

  const [battle, setBattle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/storyline`, {
      headers: {
        Authorization: "Bearer mock-token",
      },
    })    
      .then((response) => {
        if (!response.ok) {
          throw new Error("Challenges konnten nicht geladen werden");
        }
        return response.json();
      })
      .then((data) => {
        console.log("Storyline Mock:", data);

        // Erstes Battle aus der Mock-Antwort nehmen
        setBattle(data[0]);
      })
      .catch((error) => {
        console.error(error);
        setError("Challenges konnten nicht geladen werden.");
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
            <SidebarItem text="Activities" to="/activities" />
            <SidebarItem text="Characters" to="/characters" />
            <SidebarItem text="Monsters" to="/monsters" />
            <SidebarItem text="Challenges" to="/challenges" active />
            <SidebarItem text="Weekly Challenge" to="/weekly-challenge" />
            <SidebarItem text="Profile" to="/profile" />
          </nav>
        </aside>

        <main className="flex-1 p-8">
          <div className="flex justify-between items-start mb-10">
            <div>
              <p className="text-textSecondary text-sm">
                Home / Challenges
              </p>

              <h1 className="text-5xl font-bold mt-2">
                Challenges
              </h1>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6 mb-6">
            <div className="lg:col-span-2 bg-darkSurface rounded-2xl p-8 shadow-lg">
              <h2 className="text-2xl font-semibold mb-2">
                Level Challenges
              </h2>

              <p className="text-gray-400 text-sm mb-6">
                Complete 2 of 3 challenges to defeat the boss.
              </p>
              {loading && <p className="text-gray-400">Loading challenges...</p>}
              {error && <p className="text-red-400">{error}</p>}
              <div className="space-y-5">
                {battle?.monster_challenges?.map((challenge) => (
                  <ChallengeItem
                    key={challenge.id}
                    title={challenge.category}
                    description={challenge.description}
                    progress={`${Math.round(challenge.progression * 100)}%`}
                    progression={challenge.progression}
                    status={
                      challenge.finished
                        ? "Completed"
                        : challenge.progression >= 1
                          ? "Ready to complete"
                          : "In Progress"
                    }
                    completed={challenge.finished}
                    ready={!challenge.finished && challenge.progression >= 1}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-darkSurface rounded-2xl p-6 shadow-lg">
                <h2 className="text-2xl font-semibold mb-4">
                  Boss
                </h2>

                <img
                  src={battle?.monster?.image || "/monster.jpg"}
                  alt="boss"
                  className="w-full h-64 object-cover rounded-xl border border-white/10 mb-5"
                />

                <h3 className="text-xl font-semibold">
                  {battle?.monster?.name || "Boss"}
                </h3>

                <p className="text-gray-300 text-sm mt-2 mb-5">
                  The boss takes damage when level challenges are completed.
                </p>

                <div className="flex justify-between mb-2 text-sm text-gray-300">
                  <span>Boss Damage</span>
                  <span>{battle?.monster_challenges?.filter((c) => c.finished).length || 0} / 2</span>
                </div>

                <div className="w-full bg-gray-700 h-3 rounded-full overflow-hidden mb-4">
                  <div className="bg-primary h-3 rounded-full"
                    style={{
                      width: `${Math.min(
                        ((battle?.monster_challenges?.filter((c) => c.finished).length || 0) / 2) * 100,
                        100
                      )}%`
                    }}
                  ></div>
                </div>

                <p className="text-gray-400 text-sm">
                  Complete one more challenge to defeat this boss.
                </p>
              </div>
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
      className={`block px-4 py-3 rounded-xl transition text-sm ${active
        ? "bg-primary text-white"
        : "text-gray-300 hover:bg-white/5 hover:text-white"
        }`}
    >
      {text}
    </Link>
  );
}

function ChallengeItem({
  title,
  description,
  progress,
  progression,
  status,
  completed,
  ready,
}) {
  return (
    <div
      className={`rounded-xl p-5 border transition ${completed
        ? "bg-green-500/10 border-green-500/40"
        : "bg-[#111827] border-white/10 hover:border-primary"
        }`}
    >
      <div className="flex justify-between items-start gap-4 mb-4">
        <div>
          <h3 className="text-lg font-semibold">
            {title}
          </h3>

          <p className="text-gray-400 text-sm mt-1">
            {description}
          </p>
        </div>

        <span
          className={`text-xs px-3 py-1 rounded-full whitespace-nowrap ${completed
            ? "bg-green-500/20 text-green-400"
            : ready
              ? "bg-primary/20 text-primary"
              : "bg-accent/20 text-accent"
            }`}
        >
          {status}
        </span>
      </div>

      <div className="flex justify-between mb-2 text-sm text-gray-300">
        <span>Progress</span>
        <span>{progress}</span>
      </div>

      <div className="w-full bg-gray-700 h-3 rounded-full overflow-hidden mb-5">
        <div
          className={`h-3 rounded-full ${completed ? "bg-green-500" : "bg-accent"
            }`}
          style={{ width: `${Math.round(progression * 100)}%` }}
        ></div>
      </div>

      <div className="flex justify-end">
        {completed ? (
          <button
            type="button"
            disabled
            className="bg-green-500/20 text-green-400 px-4 py-2 rounded-lg text-sm font-medium cursor-default"
          >
            Completed
          </button>
        ) : ready ? (
          <button
            type="button"
            className="bg-primary hover:bg-primaryDark px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            Complete Challenge
          </button>
        ) : (
          <button
            type="button"
            disabled
            className="bg-gray-700 text-gray-400 px-4 py-2 rounded-lg text-sm font-medium cursor-not-allowed"
          >
            Not ready yet
          </button>
        )}
      </div>
    </div>
  );
}