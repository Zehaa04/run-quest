import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { apiFetch, apiFetchJson } from "../utils/api";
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

export default function Profile() {
  const [user, setUser] = useState(null);
  const [characters, setCharacters] = useState([]);
  const [storyline, setStoryline] = useState([]);
  const [stravaUrl, setStravaUrl] = useState("");
  const [stravaConnected, setStravaConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const [userData, characterData, stravaStatus] = await Promise.all([
          apiFetchJson("/users/profile"),
          apiFetchJson("/characters"),
          apiFetchJson("/integrations/strava/status"),
        ]);

        const active = characterData.find((character) => character.active) || characterData[0];
        let battles = [];

        if (active?.roadmap?.id) {
          const roadmap = await apiFetchJson(`/roadmaps/${active.roadmap.id}`);
          battles = roadmap.battles || [];
        }

        setUser(userData);
        setCharacters(characterData);
        setStoryline(battles);
        setStravaConnected(Boolean(stravaStatus.connected));
        setStravaUrl(stravaStatus.connectUrl || "");
      } catch (error) {
        console.error(error);
        setError("Profildaten konnten nicht geladen werden.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  const activeCharacter =
    characters.find((character) => character.active) || characters[0];
  const activeCharacterImage = activeCharacter?.image
    ? characterImages[activeCharacter.image]
    : undefined;

  const completedChallenges = storyline.flatMap((battle) => battle.challenges || [])
    .filter((challenge) => challenge.finished);

  const totalMovingTime = completedChallenges.reduce(
    (sum, challenge) => sum + getCompletedChallengeValue(challenge, "moving_time"),
    0
  );

  const totalDistance = completedChallenges.reduce(
    (sum, challenge) => sum + getCompletedChallengeValue(challenge, "distance"),
    0
  ) / 1000;

  const totalElevationGain = completedChallenges.reduce(
    (sum, challenge) => sum + getCompletedChallengeValue(challenge, "total_elevation_gain"),
    0
  );

  const finishedBattles = storyline.filter((battle) => battle.finished).length;
  const displayName = [user?.first_name, user?.last_name].filter(Boolean).join(" ") || user?.email || "Unknown";

  async function handleDisconnectStrava() {
    try {
      const response = await apiFetch("/integrations/strava", {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Strava konnte nicht getrennt werden");
      }

      const stravaStatus = await apiFetchJson("/integrations/strava/status");

      setStravaConnected(Boolean(stravaStatus.connected));
      setStravaUrl(stravaStatus.connectUrl || "");
    } catch (error) {
      console.error(error);
      setError("Strava konnte nicht getrennt werden.");
    }
  }

  async function handleDeleteAccount() {
    if (!user?.id) {
      return;
    }

    const confirmed = window.confirm("Diesen Account wirklich dauerhaft löschen?");

    if (!confirmed) {
      return;
    }

    try {
      const response = await apiFetch("/users/" + user.id, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Account konnte nicht gelöscht werden");
      }

      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    } catch (error) {
      console.error(error);
      setError("Account konnte nicht gelöscht werden.");
    }
  }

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
                  <InfoCard label="Name" value={displayName} />
                  <InfoCard label="User ID" value={user?.id || "-"} />
                  <InfoCard label="Athlete Level" value={user?.athlete_level || "-"} />
                </div>
              </div>

              <div className="bg-darkSurface rounded-2xl p-8 shadow-lg">
                <h2 className="text-2xl font-semibold mb-2">
                  Progress Summary
                </h2>

                <p className="text-gray-400 text-sm mb-6">
                  Your current progress based on completed challenges.
                </p>

                <div className="grid md:grid-cols-3 gap-4">
                  <InfoCard label="Running Time" value={formatMovingTime(totalMovingTime)} />
                  <InfoCard label="Total Distance" value={formatDistance(totalDistance) + " km"} />
                  <InfoCard label="Elevation Gain" value={Math.round(totalElevationGain) + " m"} />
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
                {activeCharacterImage && (
                  <img
                    src={activeCharacterImage}
                    alt={activeCharacter?.name || "active character"}
                    className="w-full h-64 object-contain rounded-xl border border-white/10 mb-5"
                  />
                )}

                <h3 className="text-xl font-semibold">
                  {activeCharacter?.name || "No character selected"}
                </h3>

                <p className="text-gray-400 text-sm mt-2">
                  {activeCharacter?.race || "Unknown Race"} ·{" "}
                  {activeCharacter?.class || "Unknown Class"}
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
                  {stravaConnected
                    ? "Your Strava account is connected."
                    : "Connect your Strava account to import activities."}
                </p>
                {stravaConnected ? (
                  <button
                    type="button"
                    onClick={handleDisconnectStrava}
                    className="block w-full text-center bg-primary hover:bg-primaryDark px-4 py-2 rounded-lg text-sm font-medium transition"
                  >
                    Disconnect Strava
                  </button>
                ) : (
                  <a
                    href={stravaUrl || "#"}
                    className="block text-center bg-primary hover:bg-primaryDark px-4 py-2 rounded-lg text-sm font-medium transition"
                  >
                    Connect Strava
                  </a>
                )}

                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  disabled={!user?.id}
                  className="mt-3 block w-full text-center bg-red-600 hover:bg-red-700 disabled:bg-red-900/60 disabled:cursor-not-allowed px-4 py-2 rounded-lg text-sm font-medium transition"
                >
                  Delete Account
                </button>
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

function getCompletedChallengeValue(challenge, field) {
  if (challenge[field] == null) {
    return 0;
  }

  return Number(challenge.used_activity_value ?? challenge[field]) || 0;
}

function formatDistance(kilometers) {
  return (Number(kilometers) || 0).toFixed(1);
}

function formatMovingTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return `${hours}h ${minutes}min`;
}
