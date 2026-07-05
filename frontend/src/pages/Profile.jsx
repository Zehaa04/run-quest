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

const rankImageModules = import.meta.glob("../assets/badges/rank_*.png", {
  eager: true,
  import: "default",
});
const rankImages = Object.fromEntries(
  Object.entries(rankImageModules).map(([path, src]) => [
    path.split("/").pop(),
    src,
  ])
);

const WEEKLY_CHALLENGE_MILESTONES = [
  [1, 1],
  [3, 2],
  [5, 3],
  [10, 4],
  [15, 5],
  [20, 6],
  [30, 7],
  [40, 8],
  [50, 9],
  [75, 10],
  [100, 11],
  [125, 12],
  [150, 13],
  [175, 14],
  [200, 15],
  [250, 16],
  [300, 17],
  [350, 18],
  [400, 19],
  [450, 20],
  [500, 21],
  [600, 22],
  [700, 23],
  [800, 24],
  [1000, 25],
];

const WEEKLY_RANK_NAMES = {
  1: "Kupfer I",
  2: "Kupfer II",
  3: "Kupfer III",
  4: "Bronze I",
  5: "Bronze II",
  6: "Bronze III",
  7: "Eisen I",
  8: "Eisen II",
  9: "Eisen III",
  10: "Stahl I",
  11: "Stahl II",
  12: "Stahl III",
  13: "Mithril I",
  14: "Mithril II",
  15: "Mithril III",
  16: "Kristall I",
  17: "Kristall II",
  18: "Kristall III",
  19: "Drachen I",
  20: "Drachen II",
  21: "Drachen III",
  22: "Astral I",
  23: "Astral II",
  24: "Astral III",
  25: "Unsterblicher Gott",
};

export default function Profile() {
  const [user, setUser] = useState(null);
  const [characters, setCharacters] = useState([]);
  const [storyline, setStoryline] = useState([]);
  const [stravaUrl, setStravaUrl] = useState("");
  const [stravaConnected, setStravaConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [integrationStatus, setIntegrationStatus] = useState(null);
  const [weeklyChallengeSummary, setWeeklyChallengeSummary] = useState({ finished_count: 0 });
  const [gameProgress, setGameProgress] = useState({
    charactersCount: 0,
    finishedChallengesCount: 0,
    finishedBattlesCount: 0,
  });

  useEffect(() => {
    async function loadProfile() {
      try {
        const [userData, characterData, stravaStatus, weeklySummary, gameProgressData] = await Promise.all([
          apiFetchJson("/users/me"),
          apiFetchJson("/characters"),
          apiFetchJson("/integrations/status"),
          apiFetchJson("/weekly-challenges/summary"),
          apiFetchJson("/users/me/game-progress"),
        ]);

        const characters = characterData._embedded?.characters ?? [];
        const active = characters.find((character) => character.active) || characters[0];
        let battles = [];

        // Only load battles for active character for progress display (not for counting)
        if (active?.roadmap?.id) {
          try {
            const roadmap = await apiFetchJson(`/roadmaps/${active.roadmap.id}`);
            battles = roadmap.battles || [];
          } catch (error) {
            console.warn(`Failed to load roadmap for active character ${active.id}:`, error);
          }
        }

        setUser(userData);
        setCharacters(characters);
        setStoryline(battles);
        setStravaConnected(Boolean(stravaStatus.connected));
        setStravaUrl(stravaStatus.connectUrl || "");
        setWeeklyChallengeSummary(weeklySummary || { finished_count: 0 });
        setGameProgress(gameProgressData || { charactersCount: 0, finishedChallengesCount: 0, finishedBattlesCount: 0 });

        const params = new URLSearchParams(window.location.search);
        const response = params.get("integration_response");
        if (response === "connected") setIntegrationStatus("connected");
        if (response === "error") setIntegrationStatus("error");
        if (response) window.history.replaceState({}, "", window.location.pathname);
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

  // Calculate finished challenges and battles from active character's storyline for progress summary display
  const finishedChallenges = storyline.flatMap((battle) => battle.challenges || [])
    .filter((challenge) => challenge.finished);

  const totalMovingTime = finishedChallenges.reduce(
    (sum, challenge) => sum + getFinishedChallengeValue(challenge, "moving_time"),
    0
  );

  const totalDistance = finishedChallenges.reduce(
    (sum, challenge) => sum + getFinishedChallengeValue(challenge, "distance"),
    0
  );

  const totalElevationGain = finishedChallenges.reduce(
    (sum, challenge) => sum + getFinishedChallengeValue(challenge, "total_elevation_gain"),
    0
  );

  // Note: finishedBattles and finishedChallenges for Game Progress now come from backend
  // The variables below are only used for the active character's progress summary display
  const displayName = [user?.first_name, user?.last_name].filter(Boolean).join(" ") || user?.email || "Unknown";
  const weeklyBadge = getWeeklyChallengeBadge(weeklyChallengeSummary.finished_count || 0);

  async function handleDisconnectStrava() {
    try {
      const response = await apiFetch("/integrations", {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Strava konnte nicht getrennt werden");
      }

      const stravaStatus = await apiFetchJson("/integrations/status");

      setStravaConnected(Boolean(stravaStatus.connected));
      setStravaUrl(stravaStatus.connectUrl || "");
    } catch (error) {
      console.error(error);
      setError("Strava konnte nicht getrennt werden.");
    }
  }

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState("");

  async function handleDeleteAccount() {
    setShowDeleteConfirm(true);
  }

  async function confirmDeleteAccount() {
    if (deleteConfirmInput !== "DELETE") {
      setError("Please type DELETE to confirm account deletion.");
      return;
    }

    try {
      const response = await apiFetch("/users/me", { method: "DELETE" });

      if (!response.ok) throw new Error("Account konnte nicht gelöscht werden");

      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    } catch (error) {
      console.error(error);
      setError("Account konnte nicht gelöscht werden.");
    } finally {
      setShowDeleteConfirm(false);
      setDeleteConfirmInput("");
    }
  }

  function cancelDeleteAccount() {
    setShowDeleteConfirm(false);
    setDeleteConfirmInput("");
  }

  return (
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
          {integrationStatus && (
              <p className={`mb-6 ${integrationStatus === "connected" ? "text-green-400" : "text-red-400"}`}>
                {integrationStatus === "connected"
                    ? "Strava successfully connected!"
                    : "Strava connection failed. Please try again."}
              </p>
          )}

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
                  Your current progress based on finished challenges.
                </p>

                <div className="grid md:grid-cols-3 gap-4">
                  <InfoCard label="Running Time" value={formatMovingTime(totalMovingTime)} />
                  <InfoCard label="Total Distance" value={formatDistance(totalDistance) + " km"} />
                  <InfoCard label="Elevation Gain" value={Math.round(totalElevationGain) + " m"} />
                </div>
              </div>

              <WeeklyChallengeBadge badge={weeklyBadge} />

              <div className="bg-darkSurface rounded-2xl p-8 shadow-lg">
                <h2 className="text-2xl font-semibold mb-2">
                  Game Progress
                </h2>

                <p className="text-gray-400 text-sm mb-6">
                  Overview of your RPG progress across battles and characters.
                </p>

                <div className="grid md:grid-cols-3 gap-4">
                  <InfoCard label="Characters" value={gameProgress.charactersCount} />
                  <InfoCard label="Finished Challenges" value={gameProgress.finishedChallengesCount} />
                  <InfoCard label="Finished Battles" value={gameProgress.finishedBattlesCount} />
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
              </div>

              <div className="bg-darkSurface rounded-2xl p-6 shadow-lg">
                <h2 className="text-2xl font-semibold mb-4">
                  Account
                </h2>

                <p className="text-gray-400 text-sm mb-5">
                  Deleting your account is permanent and cannot be undone.
                </p>

                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  disabled={!user?.id}
                  className="block w-full text-center bg-red-600 hover:bg-red-700 disabled:bg-red-900/60 disabled:cursor-not-allowed px-4 py-2 rounded-lg text-sm font-medium transition"
                >
                  Delete Account
                </button>

                {showDeleteConfirm && (
                  <div className="mt-4 p-4 bg-[#111827] rounded-xl border border-red-500/30">
                    <p className="text-red-400 text-sm mb-3">
                      Type <strong>DELETE</strong> to confirm account deletion:
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={deleteConfirmInput}
                        onChange={(e) => setDeleteConfirmInput(e.target.value.toUpperCase())}
                        placeholder="DELETE"
                        className="flex-1 px-3 py-2 rounded-lg bg-white/10 border border-red-500/30 text-white placeholder:text-gray-500 focus:outline-none focus:border-red-500"
                      />
                      <button
                        type="button"
                        onClick={confirmDeleteAccount}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm font-medium transition"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={cancelDeleteAccount}
                        className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg text-sm font-medium transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
  );
}



function WeeklyChallengeBadge({ badge }) {
  const currentImage = getRankImage(badge.rank);

  return (
    <div className="bg-darkSurface rounded-2xl p-8 shadow-lg">
      <div className="flex flex-col md:flex-row md:items-center gap-6">
        <div className="w-28 h-28 shrink-0 rounded-2xl bg-[#111827] border border-white/10 flex items-center justify-center overflow-hidden">
          {currentImage ? (
            <img
              src={currentImage}
              alt={badge.rankName}
              className="w-full h-full object-contain p-3"
            />
          ) : (
            <span className="text-3xl font-bold text-primary">{badge.rank || "-"}</span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-gray-400 text-sm">Weekly Challenge Badge</p>
          <h2 className="text-2xl font-semibold mt-1">{badge.rankName}</h2>
          <p className="text-gray-400 text-sm mt-2">
            {badge.finishedCount} finished weekly challenges
          </p>

          <div className="mt-5">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-400">{badge.nextLabel}</span>
              <span className="font-semibold">{badge.progressLabel}</span>
            </div>
            <div className="h-3 bg-[#111827] rounded-full overflow-hidden border border-white/10">
              <div
                className="h-full bg-primary transition-all duration-500"
                style={{ width: badge.progressPercent + "%" }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-3 mt-6">
        {WEEKLY_CHALLENGE_MILESTONES.map(([required, rank]) => (
          <RankBadgeTile
            key={rank}
            rank={rank}
            required={required}
            unlocked={badge.finishedCount >= required}
          />
        ))}
      </div>
    </div>
  );
}

function RankBadgeTile({ rank, required, unlocked }) {
  const image = getRankImage(rank);
  const className = "aspect-square rounded-lg border flex items-center justify-center bg-[#111827] overflow-hidden "
    + (unlocked ? "border-primary/60" : "border-white/10 opacity-35 grayscale");

  return (
    <div
      className={className}
      title={WEEKLY_RANK_NAMES[rank] + " - " + required + " weekly challenges"}
    >
      {image ? (
        <img
          src={image}
          alt={WEEKLY_RANK_NAMES[rank]}
          className="w-full h-full object-contain p-1.5"
        />
      ) : (
        <span className="text-xs font-semibold">{rank}</span>
      )}
    </div>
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


function getWeeklyChallengeBadge(finishedCount) {
  const count = Number(finishedCount) || 0;
  let current = null;
  let next = WEEKLY_CHALLENGE_MILESTONES[0];

  for (const milestone of WEEKLY_CHALLENGE_MILESTONES) {
    if (count >= milestone[0]) {
      current = milestone;
      next = null;
    } else {
      next = milestone;
      break;
    }
  }

  const rank = current?.[1] ?? 0;
  const rankName = rank > 0 ? WEEKLY_RANK_NAMES[rank] : "Noch kein Badge";
  const currentRequired = current?.[0] ?? 0;
  const nextRequired = next?.[0] ?? currentRequired;
  const progressRange = Math.max(1, nextRequired - currentRequired);
  const progressValue = next ? Math.max(0, count - currentRequired) : progressRange;
  const progressPercent = Math.min(100, Math.round((progressValue / progressRange) * 100));

  return {
    finishedCount: count,
    rank,
    rankName,
    nextLabel: next ? "Next: " + WEEKLY_RANK_NAMES[next[1]] : "Maximum rank reached",
    progressLabel: next ? count + " / " + nextRequired : count + " / " + currentRequired,
    progressPercent,
  };
}

function getRankImage(rank) {
  if (!rank) {
    return null;
  }

  return rankImages["rank_" + rank + ".png"] || null;
}
function getFinishedChallengeValue(challenge, field) {
  if (challenge[field] == null) {
    return 0;
  }

  return Number(challenge.used_activity_value ?? challenge[field]) || 0;
}

function formatDistance(meters) {
  return ((Number(meters) || 0) / 1000).toFixed(2);
}

function formatMovingTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return `${hours}h ${minutes}min`;
}
