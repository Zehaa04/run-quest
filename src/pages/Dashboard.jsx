import { Link } from "react-router-dom";

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-darkBg text-white p-8">

      <div className="max-w-7xl mx-auto space-y-8">

        <div className="grid md:grid-cols-3 gap-6">

          <Card>
            <div className="w-full h-40 flex items-center justify-center mb-4">
              <img
                src="/run.jpg"
                className="max-h-full max-w-full object-contain rounded"
              />
            </div>

            <h3 className="font-semibold text-lg">
              Track Your Runs
            </h3>

            <p className="text-sm text-gray-300">
              Sync with Strava and log your activities
            </p>
          </Card>

          <Link to="/characters">
            <Card clickable>

              <div className="w-full h-40 flex items-center justify-center mb-4">
                <img
                  src="/character.jpg"
                  className="max-h-full max-w-full object-contain rounded"
                />
              </div>

              <h3 className="font-semibold text-lg">
                Level Up Your Hero
              </h3>

              <p className="text-sm text-gray-300">
                Create and upgrade your character
              </p>

            </Card>
          </Link>

          <Card>
            <div className="w-full h-40 flex items-center justify-center mb-4">
              <img
                src="/monster.jpg"
                className="max-h-full max-w-full object-contain rounded"
              />
            </div>

            <h3 className="font-semibold text-lg">
              Battle Monsters
            </h3>

            <p className="text-sm text-gray-300">
              Fight creatures and earn rewards
            </p>
          </Card>

        </div>

        <div className="grid md:grid-cols-3 gap-6">

          <Card>
            <h3 className="font-semibold mb-2">
              Level 8 Ranger
            </h3>

            <p className="text-sm text-gray-300">
              XP: 3450 / 4200
            </p>

            <div className="w-full bg-gray-700 h-2 rounded mt-3">
              <div className="bg-accent h-2 rounded w-3/4"></div>
            </div>
          </Card>

          <Card>
            <h3 className="font-semibold mb-2">
              Today's Quest
            </h3>

            <p className="text-sm text-gray-300">
              Run 5 km
            </p>

            <p className="text-sm text-gray-300">
              Defeat the Goblin
            </p>
          </Card>

          <Card>
            <h3 className="font-semibold text-accent text-xl">
              +250 XP
            </h3>

            <p className="text-sm text-gray-300">
              Quest Completed
            </p>
          </Card>

        </div>

        <div className="grid md:grid-cols-2 gap-6">

          <Card>
            <h3 className="font-semibold mb-4">
              This Week's Challenge
            </h3>

            <div className="w-full bg-gray-700 h-3 rounded">
              <div className="bg-gradient-to-r from-green-400 via-yellow-400 to-red-500 h-3 rounded w-4/5"></div>
            </div>

            <p className="text-sm mt-2 text-gray-300">
              8 / 10 km
            </p>
          </Card>

          <Card>
            <h3 className="font-semibold mb-4">
              Achievements
            </h3>

            <ul className="space-y-2 text-sm text-gray-300">
              <li>Trail Explorer</li>
              <li>Monster Slayer</li>
              <li>Early Bird</li>
            </ul>
          </Card>

        </div>

      </div>

    </div>
  );
}

function Card({ children, clickable }) {
  return (
    <div
      className={`bg-darkSurface p-6 rounded-xl shadow-md transition-all duration-200 ${
        clickable
          ? "hover:shadow-xl hover:scale-[1.02] cursor-pointer border border-white/5 hover:border-primary"
          : "hover:shadow-xl hover:scale-[1.02]"
      }`}
    >
      {children}
    </div>
  );
}