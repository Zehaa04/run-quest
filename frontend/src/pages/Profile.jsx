import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { API_URL } from "../config";
import defaultCharacterImage from "../assets/characters/male_dwarf_barbarian.png";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [characters, setCharacters] = useState([]);
  const [activities, setActivities] = useState([]);
  const [storyline, setStoryline] = useState([]);
  const [stravaUrl, setStravaUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const authHeader = {
    Authorization: "Bearer mock-token",
  };

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/users/1337`, {
        headers: authHeader,
      }).then((response) => {
        if (!response.ok) {
          throw new Error("User konnte nicht geladen werden");
        }
        return response.json();
      }),

      fetch(`${API_URL}/characters`, {
        headers: authHeader,
      }).then((response) => {
        if (!response.ok) {
          throw new Error("Characters konnten nicht geladen werden");
        }
        return response.json();
      }),

      fetch(`${API_URL}/activities`, {
        headers: authHeader,
      }).then((response) => {
        if (!response.ok) {
          throw new Error("Activities konnten nicht geladen werden");
        }
        return response.json();
      }),

      fetch(`${API_URL}/storyline`, {
        headers: authHeader,
      }).then((response) => {
        if (!response.ok) {
          throw new Error("Storyline konnte nicht geladen werden");
        }
        return response.json();
      }),

      fetch(`${API_URL}/strava_connect`, {
        method: "POST",
        headers: authHeader,
      }).then((response) => {
        if (!response.ok) {
          throw new Error("Strava-Link konnte nicht geladen werden");
        }
        return response.json();
      }),
    ])
      .then(([userData, characterData, activityData, storylineData, stravaData]) => {
        console.log("User Mock:", userData);
        console.log("Characters Mock:", characterData);
        console.log("Activities Mock:", activityData);
        console.log("Storyline Mock:", storylineData);
        console.log("Strava Mock:", stravaData);

        setUser(userData);
        setCharacters(characterData);
        setActivities(activityData);
        setStoryline(storylineData);
        setStravaUrl(stravaData);
      })
      .catch((error) => {
        console.error(error);
        setError("Profildaten konnten nicht geladen werden.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const activeCharacter =
    characters.find((character) => character.active) || characters[0];

  const totalMovingTime = activities.reduce(
    (sum, activity) => sum + (activity.moving_time || 0),
    0
  );

  const totalCalories = activities.reduce(
    (sum, activity) => sum + (activity.calories || 0),
    0
  );

  const totalDistance = storyline.reduce(
    (sum, battle) => sum + (battle.total_distance || 0),
    0
  );

  const finishedBattles = storyline.filter((battle) => battle.finished).length;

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
            <SidebarItem text="Roadmap" to="/roadmap" />
            <SidebarItem text="Challenges" to="/challenges" />
            <SidebarItem text="Weekly Challenge" to="/weekly-challenge" />
            <SidebarItem text="Profile" to="/profile" active />
          </nav>
        </aside>

        <main className="flex-1 p-8">
          <div className="mb-10">
            <p className="text-textSecondary text-sm">
              Home / Profile
            </p>

            <h1 className="text-5xl font-bold mt-2">
              Profile
            </h1>

            <p className="text-gray-400 mt-3">
              View your account, active character and Strava-based progress.
            </p>
          </div>

          {loading && <p className="text-gray-400">Loading profile...</p>}
          {error && <p className="text-red-400 mb-6">{error}</p>}

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-darkSurface rounded-2xl p-8 shadow-lg">
                <h2 className="text-2xl font-semibold mb-6">
                  Account
                </h2>

                <div className="grid md:grid-cols-3 gap-4">
                  <InfoCard label="Username" value={user?.username || "Unknown"} />
                  <InfoCard label="User ID" value={user?.id || "-"} />
                  <InfoCard label="Athlete Level" value={user?.athlete_level || "-"} />
                </div>
              </div>

              <div className="bg-darkSurface rounded-2xl p-8 shadow-lg">
                <h2 className="text-2xl font-semibold mb-2">
                  Progress Summary
                </h2>

                <p className="text-gray-400 text-sm mb-6">
                  Your current progress based on Strava activities and storyline data.
                </p>

                <div className="grid md:grid-cols-3 gap-4">
                  <InfoCard label="Running Time" value={formatMovingTime(totalMovingTime)} />
                  <InfoCard label="Total Distance" value={`${totalDistance} km`} />
                  <InfoCard label="Calories Burned" value={totalCalories} />
                </div>
              </div>

              <div className="bg-darkSurface rounded-2xl p-8 shadow-lg">
                <h2 className="text-2xl font-semibold mb-2">
                  Game Progress
                </h2>

                <p className="text-gray-400 text-sm mb-6">
                  Overview of your RPG progress across battles and characters.
                </p>

                <div className="grid md:grid-cols-3 gap-4">
                  <InfoCard label="Characters" value={characters.length} />
                  <InfoCard label="Battles" value={storyline.length} />
                  <InfoCard label="Finished Battles" value={finishedBattles} />
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-darkSurface rounded-2xl p-6 shadow-lg">
                <h2 className="text-2xl font-semibold mb-4">
                  Active Character
                </h2>

                <img
                  src={defaultCharacterImage}
                  alt="active character"
                  className="w-full h-64 object-cover rounded-xl border border-white/10 mb-5"
                />

                <h3 className="text-xl font-semibold">
                  {activeCharacter?.name || "No character selected"}
                </h3>

                <p className="text-gray-400 text-sm mt-2">
                  {activeCharacter?.race?.name || "Unknown Race"} ·{" "}
                  {activeCharacter?.class?.name || "Unknown Class"}
                </p>

                <div className="mt-5 space-y-3">
                  <StatusRow
                    label="Roadmap Level"
                    value={activeCharacter?.roadmap_level || "-"}
                  />
                  <StatusRow
                    label="Active"
                    value={activeCharacter?.active ? "Yes" : "No"}
                  />
                </div>
              </div>

              <div className="bg-darkSurface rounded-2xl p-6 shadow-lg">
                <h2 className="text-2xl font-semibold mb-4">
                  Strava Connection
                </h2>

                <p className="text-gray-400 text-sm mb-5">
                  Connect your Strava account to import activities.
                </p>

                <a
                  href={stravaUrl || "#"}
                  className="block text-center bg-primary hover:bg-primaryDark px-4 py-2 rounded-lg text-sm font-medium transition"
                >
                  Connect Strava
                </a>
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

function InfoCard({ label, value }) {
  return (
    <div className="bg-[#111827] rounded-xl p-5 border border-white/10">
      <p className="text-gray-400 text-sm">
        {label}
      </p>

      <p className="text-2xl font-semibold mt-2">
        {value}
      </p>
    </div>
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

function formatMovingTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return `${hours}h ${minutes}min`;
}