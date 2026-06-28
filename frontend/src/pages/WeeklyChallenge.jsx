import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { apiFetchJson } from "../utils/api";

function getTimeUntil(dateValue) {
  if (!dateValue) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const target = new Date(dateValue);
  const diff = Math.max(0, target - new Date());

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function getChallengeStatus(challenge) {
  if (!challenge) return "Loading";
  if (challenge.finished) return "Finished";
  if (challenge._links?.finish) return "Ready";
  return "Active";
}

function getStatusClasses(status) {
  if (status === "Finished") return "bg-green-500/20 text-green-400";
  if (status === "Ready") return "bg-accent/20 text-accent";
  return "bg-primary/20 text-primary";
}

function formatBattleGoal(challenge) {
  if (!challenge) return "-";

  const target = challenge.target_battles ?? 0;
  const completed = challenge.completed_battles ?? 0;
  const label = target === 1 ? "Battle" : "Battles";

  return `${completed} / ${target} ${label}`;
}

export default function WeeklyChallenge() {
  const [challenge, setChallenge] = useState(null);
  const [timeLeft, setTimeLeft] = useState(() => getTimeUntil(null));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [finishing, setFinishing] = useState(false);
  const [finishError, setFinishError] = useState("");

  useEffect(() => {
    async function loadWeeklyChallenge() {
      try {
        const data = await apiFetchJson("/weekly_challenges");
        setChallenge(data);
        setTimeLeft(getTimeUntil(data.week_end));
      } catch (err) {
        console.error("Could not load weekly challenge:", err);
        setError("Weekly challenge could not be loaded.");
      } finally {
        setLoading(false);
      }
    }

    loadWeeklyChallenge();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(getTimeUntil(challenge?.week_end));
    }, 1000);

    return () => clearInterval(interval);
  }, [challenge?.week_end]);

  async function handleFinish() {
    const finishLink = challenge?._links?.finish;
    if (!finishLink) return;

    setFinishing(true);
    setFinishError("");

    try {
      const updated = await apiFetchJson(finishLink.href, {
        method: finishLink.method || "POST",
      });
      setChallenge(updated);
      setTimeLeft(getTimeUntil(updated.week_end));
    } catch (err) {
      console.error("Could not finish weekly challenge:", err);
      setFinishError(err?.message || "Weekly challenge could not be finished.");
    } finally {
      setFinishing(false);
    }
  }

  const status = getChallengeStatus(challenge);
  const progress = Math.round(Math.min(challenge?.progression ?? 0, 1) * 100);
  const canFinish = !!challenge?._links?.finish;

  return (
    <main className="flex-1 p-8">
      <div className="mb-10">
        <p className="text-textSecondary text-sm">
          Home / Weekly Challenge
        </p>

        <h1 className="text-5xl font-bold mt-2">
          Weekly Challenge
        </h1>

        <p className="text-gray-400 mt-3">
          A weekly goal to keep you motivated between boss fights.
        </p>
      </div>

      {loading && <p className="text-gray-400">Loading weekly challenge...</p>}
      {error && <p className="text-red-400">{error}</p>}

      {!loading && !error && challenge && (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-darkSurface rounded-2xl p-8 shadow-lg">
            <h2 className="text-2xl font-semibold mb-2">
              Current Weekly Challenge
            </h2>

            <p className="text-gray-400 text-sm mb-6">
              Complete weekly goals to earn extra progress while you move through your battles.
            </p>

            <div className="bg-[#111827] rounded-xl p-6 border border-white/10">
              <div className="flex justify-between items-start gap-4 mb-5">
                <div>
                  <h3 className="text-2xl font-semibold capitalize">
                    {challenge.category === "battle" ? "Weekly Battle Goal" : "Weekly Motivation Goal"}
                  </h3>

                  <p className="text-gray-400 text-sm mt-2">
                    {challenge.description}
                  </p>
                </div>

                <span className={`text-xs px-3 py-1 rounded-full whitespace-nowrap ${getStatusClasses(status)}`}>
                  {status}
                </span>
              </div>

              <div className="grid sm:grid-cols-3 gap-4 mb-6">
                <div className="rounded-lg bg-darkSurface p-4 border border-white/5">
                  <p className="text-gray-400 text-xs">Goal</p>
                  <p className="text-lg font-semibold mt-1">{formatBattleGoal(challenge)}</p>
                </div>

                <div className="rounded-lg bg-darkSurface p-4 border border-white/5">
                  <p className="text-gray-400 text-xs">Focus</p>
                  <p className="text-lg font-semibold mt-1">Consistency</p>
                </div>

                <div className="rounded-lg bg-darkSurface p-4 border border-white/5">
                  <p className="text-gray-400 text-xs">Reward</p>
                  <p className="text-lg font-semibold mt-1">Bonus Progress</p>
                </div>
              </div>

              <div className="mb-6">
                <div className="flex justify-between mb-2 text-sm text-gray-300">
                  <span>Progress</span>
                  <span>{progress}%</span>
                </div>

                <div className="w-full bg-gray-700 h-3 rounded-full overflow-hidden">
                  <div
                    className={`h-3 rounded-full transition-all duration-500 ${challenge.finished ? "bg-green-500" : "bg-primary"}`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {finishError && <p className="text-red-400 text-xs mb-3">{finishError}</p>}

              {challenge.finished ? (
                <div className="block w-full text-center px-4 py-2 rounded-lg text-sm font-medium bg-green-500/20 text-green-400">
                  Weekly Challenge Finished
                </div>
              ) : canFinish ? (
                <button
                  type="button"
                  onClick={handleFinish}
                  disabled={finishing}
                  className="block w-full text-center px-4 py-2 rounded-lg text-sm font-medium bg-primary text-white hover:bg-primaryDark transition disabled:opacity-50"
                >
                  {finishing ? "Finishing..." : "Finish Weekly Challenge"}
                </button>
              ) : (
                <Link
                  to="/challenges"
                  className="block w-full text-center px-4 py-2 rounded-lg text-sm font-medium bg-primary text-white hover:bg-primaryDark transition"
                >
                  View Challenges
                </Link>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-darkSurface rounded-2xl p-6 shadow-lg">
              <h2 className="text-2xl font-semibold mb-4">
                Time Left
              </h2>

              <p className="text-4xl font-bold text-primary">
                {timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m {timeLeft.seconds}s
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
      )}
    </main>
  );
}
