import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { API_URL } from "../config";

export default function WeeklyChallenge() {

const [challenge, setChallenge] = useState(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");
useEffect(() => {
  fetch(`${API_URL}/weekly_challenges`, {
    headers: {
      Authorization: "Bearer mock-token"
    }
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Weekly Challenge konnte nicht geladen werden");
      }
      return response.json();
    })
    .then((data) => {
      console.log("Weekly Challenge Mock:", data);
      setChallenge(data[0]);
    })
    .catch((error) => {
      console.error(error);
      setError("Weekly Challenge konnte nicht geladen werden.");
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
            <SidebarItem text="Challenges" to="/challenges" />
            <SidebarItem text="Weekly Challenge" to="/weekly-challenge" active />
            <SidebarItem text="Profile" to="/profile" />
          </nav>
        </aside>

        <main className="flex-1 p-8">
          <div className="mb-10">
            <p className="text-textSecondary text-sm">
              Home / Weekly Challenge
            </p>

            <h1 className="text-5xl font-bold mt-2">
              Weekly Challenge
            </h1>

            <p className="text-gray-400 mt-3">
              Complete this weekly goal to earn extra progress and stay active.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-darkSurface rounded-2xl p-8 shadow-lg">
              <h2 className="text-2xl font-semibold mb-2">
                Current Weekly Challenge
              </h2>

              <p className="text-gray-400 text-sm mb-6">
                This challenge is independent from the boss fight and resets every week.
              </p>
                {loading && <p className="text-gray-400">Loading weekly challenge...</p>}
                {error && <p className="text-red-400">{error}</p>}

              <div className="bg-[#111827] rounded-xl p-6 border border-white/10">
                <div className="flex justify-between items-start gap-4 mb-5">
                  <div>
                    <h3 className="text-2xl font-semibold">
                      {challenge?.category || "Weekly Challenge"}
                    </h3>

                    <p className="text-gray-400 text-sm mt-2">
                      {challenge?.description || "Loading challenge..."}
                    </p>
                  </div>

                  <span className="text-xs px-3 py-1 rounded-full bg-accent/20 text-accent whitespace-nowrap">
                    {challenge?.finished ? "Completed" : "In Progress"}
                  </span>
                </div>

                <div className="flex justify-between mb-2 text-sm text-gray-300">
                  <span>Progress</span>
                  <span>{Math.round((challenge?.progression || 0) * 100)}%</span>
                </div>

                <div className="w-full bg-gray-700 h-3 rounded-full overflow-hidden mb-6">
                  <div
                    className={`h-3 rounded-full ${
                      challenge?.finished ? "bg-green-500" : "bg-accent"
                    }`}
                    style={{ width: `${Math.round((challenge?.progression || 0) * 100)}%` }}
                  ></div>
                </div>

                <button
                  type="button"
                  disabled={!challenge?.finished}
                  className={`w-full px-4 py-2 rounded-lg text-sm font-medium ${
                    challenge?.finished
                      ? "bg-green-500/20 text-green-400 cursor-default"
                      : "bg-gray-700 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  {challenge?.finished ? "Completed" : "Not ready yet"}
                </button>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-darkSurface rounded-2xl p-6 shadow-lg">
                <h2 className="text-2xl font-semibold mb-4">
                  Time Left
                </h2>

                <p className="text-4xl font-bold text-primary">
                  3d 14h
                </p>

                <p className="text-gray-400 text-sm mt-3">
                  The weekly challenge resets at the end of the week.
                </p>
              </div>

              <div className="bg-darkSurface rounded-2xl p-6 shadow-lg">
                <h2 className="text-2xl font-semibold mb-4">
                  Reward
                </h2>

                <p className="text-gray-300 text-sm">
                  Weekly challenges give bonus progress, but they are not required to defeat the boss.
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

function StatusRow({ label, value }) {
  return (
    <div className="flex justify-between border-b border-white/5 py-3 text-sm">
      <span className="text-gray-400">
        {label}
      </span>

      <span className="font-semibold">
        {value}
      </span>
    </div>
  );
}