import { Link } from "react-router-dom";

export default function Page() {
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

              <div className="space-y-5">
                <ChallengeItem
                  title="Run 10 km"
                  description="Run a total distance of 10 kilometers. Multiple tracked activities count toward this challenge."
                  progress="10 / 10 km"
                  width="w-full"
                  status="Ready to complete"
                  ready
                />

                <ChallengeItem
                  title="Complete 3 Activities"
                  description="Finish three tracked activities during this level."
                  progress="3 / 3 activities"
                  width="w-full"
                  status="Completed"
                  completed
                />

                <ChallengeItem
                  title="Burn 800 Calories"
                  description="Burn a total of 800 calories through your tracked activities."
                  progress="320 / 800 cal"
                  width="w-[40%]"
                  status="In Progress"
                />
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-darkSurface rounded-2xl p-6 shadow-lg">
                <h2 className="text-2xl font-semibold mb-4">
                  Boss
                </h2>

                <img
                  src="/monster.jpg"
                  alt="boss"
                  className="w-full h-64 object-cover rounded-xl border border-white/10 mb-5"
                />

                <h3 className="text-xl font-semibold">
                  Goblin King
                </h3>

                <p className="text-gray-300 text-sm mt-2 mb-5">
                  The boss takes damage when level challenges are completed.
                </p>

                <div className="flex justify-between mb-2 text-sm text-gray-300">
                  <span>Boss Damage</span>
                  <span>1 / 2</span>
                </div>

                <div className="w-full bg-gray-700 h-3 rounded-full overflow-hidden mb-4">
                  <div className="bg-primary h-3 w-1/2 rounded-full"></div>
                </div>

                <p className="text-gray-400 text-sm">
                  Complete one more challenge to defeat this boss.
                </p>
              </div>

              <div className="bg-darkSurface rounded-2xl p-6 shadow-lg">
                <h2 className="text-2xl font-semibold mb-6">
                  Weekly Challenge
                </h2>

                <ChallengeItem
                  title="Run 25 km this week"
                  description="Complete a total weekly distance of 25 kilometers."
                  progress="12.4 / 25 km"
                  width="w-1/2"
                  status="In Progress"
                />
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

function ChallengeItem({
  title,
  description,
  progress,
  width,
  status,
  completed,
  ready,
}) {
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
          <h3 className="text-lg font-semibold">
            {title}
          </h3>

          <p className="text-gray-400 text-sm mt-1">
            {description}
          </p>
        </div>

        <span
          className={`text-xs px-3 py-1 rounded-full whitespace-nowrap ${
            completed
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
          className={`h-3 rounded-full ${
            completed ? "bg-green-500" : "bg-accent"
          } ${width}`}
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