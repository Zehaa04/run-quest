import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { API_URL } from "../config";

export default function Dashboard() {
  const [battle, setBattle] = useState(null);
  const [weeklyChallenge, setWeeklyChallenge] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/storyline`, {
      headers: {
        Authorization: "Bearer mock-token",
      },
    })
      .then((response) => response.json())
      .then((data) => {
        setBattle(data[0]);
      })
      .catch((error) => {
        console.error(error);
        setError("Dashboard data could not be loaded.");
      });

    fetch(`${API_URL}/weekly_challenges`, {
      headers: {
        Authorization: "Bearer mock-token",
      },
    })
      .then((response) => response.json())
      .then((data) => {
        setWeeklyChallenge(data[0]);
      })
      .catch((error) => {
        console.error(error);
      });
  }, []);

  const completedChallenges =
    battle?.monster_challenges?.filter((c) => c.finished).length || 0;

  const totalChallenges =
    battle?.monster_challenges?.length || 0;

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

          {error && (
            <p className="text-red-400 mb-6">
              {error}
            </p>
          )}

          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            <StatusCard
              title="Current Character"
              value="Ranger"
              text="Mock character data until backend integration."
            />

            <StatusCard
              title="Weekly Challenge"
              value={weeklyChallenge?.category || "Loading..."}
              text={
                weeklyChallenge?.description ||
                "Loading weekly challenge..."
              }
            />
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <DashboardCard
              to="/characters"
              image="/character.jpg"
              title="Characters"
              text="View your current character and prepare your hero."
            />

            <DashboardCard
              to="/challenges"
              image={battle?.monster?.image || "/monster.jpg"}
              title="Challenges"
              text={`${completedChallenges} of ${totalChallenges} monster challenges completed.`}
            />

            <DashboardCard
              to="/weekly-challenge"
              image="/run.jpg"
              title="Weekly Challenge"
              text={
                weeklyChallenge
                  ? `${Math.round(
                      weeklyChallenge.progression * 100
                    )}% completed`
                  : "Loading weekly challenge..."
              }
            />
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

function StatusCard({ title, value, text }) {
  return (
    <div className="bg-darkSurface rounded-2xl p-6 shadow-lg border border-white/5">
      <p className="text-textSecondary text-sm mb-3">
        {title}
      </p>

      <h2 className="text-2xl font-semibold">
        {value}
      </h2>

      <p className="text-gray-400 text-sm mt-3">
        {text}
      </p>
    </div>
  );
}

function DashboardCard({ to, image, title, text }) {
  return (
    <Link to={to}>
      <div className="bg-darkSurface rounded-2xl p-6 shadow-lg border border-white/5 hover:border-primary hover:scale-[1.02] transition h-full">
        <div className="w-full h-44 flex items-center justify-center mb-5 bg-[#111827] rounded-xl border border-white/10 overflow-hidden">
          <img
            src={image}
            alt={title}
            className="max-h-full max-w-full object-contain"
          />
        </div>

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