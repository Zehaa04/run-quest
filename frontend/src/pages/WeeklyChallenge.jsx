import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { apiFetch, apiFetchJson, apiFetchHrefJson } from "../utils/api";

function parseLocalDate(dateValue) {
  if (typeof dateValue === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
    return new Date(dateValue + "T00:00:00");
  }

  return new Date(dateValue);
}

function getTimeUntil(dateValue) {
  if (!dateValue) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const target = parseLocalDate(dateValue);

  if (!Number.isFinite(target.getTime())) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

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

function formatWeekRange(challenge) {
  if (!challenge?.week_start || !challenge?.week_end) return "-";

  const start = parseLocalDate(challenge.week_start).toLocaleDateString();
  const end = parseLocalDate(challenge.week_end).toLocaleDateString();

  return `${start} - ${end}`;
}

export default function WeeklyChallenge() {
  const [challenge, setChallenge] = useState(null);
  const [weeklyChallenges, setWeeklyChallenges] = useState([]);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyTotalPages, setHistoryTotalPages] = useState(1);
  const [historyTotal, setHistoryTotal] = useState(0);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(() => getTimeUntil(null));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [finishing, setFinishing] = useState(false);
  const [finishError, setFinishError] = useState("");
  const didLoadWeeklyChallenge = useRef(false);

  useEffect(() => {
    async function loadWeeklyChallenge() {
      try {
        let response = await apiFetch("/weekly-challenges");

        if (response.status === 404) {
          response = await apiFetch("/weekly-challenges", { method: "POST" });
        }

        if (!response.ok) {
          const text = await response.text().catch(() => "");
          throw new Error(text || "Request failed: " + response.status);
        }

        const data = await response.json();
        setChallenge(data);
        setTimeLeft(getTimeUntil(data.week_end));
      } catch (err) {
        console.error("Could not load weekly challenge:", err);
        setError("Weekly challenge could not be loaded.");
      } finally {
        setLoading(false);
      }
    }

    if (!didLoadWeeklyChallenge.current) {
      didLoadWeeklyChallenge.current = true;
      loadWeeklyChallenge();
    }
  }, []);

  useEffect(() => {
    async function loadWeeklyChallengeHistory() {
      setHistoryLoading(true);

      try {
        const history = await apiFetchJson(`/weekly-challenges/history?page=${historyPage}&limit=5`);
        const items = history._embedded?.weekly_challenges ?? history.weekly_challenges ?? [];

        setWeeklyChallenges(items);
        setHistoryTotal(history.total ?? items.length);
        setHistoryTotalPages(Math.max(1, history.total_pages ?? Math.ceil((history.total ?? items.length) / (history.limit ?? 5))));
      } catch (historyErr) {
        console.warn("Could not load weekly challenge history:", historyErr);
        setWeeklyChallenges((prev) => prev.length > 0 ? prev : challenge ? [challenge] : []);
        setHistoryTotal((prev) => prev || (challenge ? 1 : 0));
        setHistoryTotalPages(1);
      } finally {
        setHistoryLoading(false);
      }
    }

    if (!loading && !error && challenge) {
      loadWeeklyChallengeHistory();
    }
  }, [challenge, error, historyPage, loading]);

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
      const updated = await apiFetchHrefJson(finishLink.href, {
        method: finishLink.method || "POST",
      });
      setChallenge(updated);
      setWeeklyChallenges((prev) => {
        const next = prev.some((item) => item.id === updated.id)
          ? prev.map((item) => (item.id === updated.id ? updated : item))
          : historyPage === 1 ? [updated, ...prev] : prev;

        return next.slice(0, 5);
      });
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
  const visibleWeeklyChallenges = weeklyChallenges.length > 0
    ? weeklyChallenges.slice(0, 5).reverse()
    : challenge ? [challenge] : [];
  const canGoToPreviousHistoryPage = historyPage > 1;
  const canGoToNextHistoryPage = historyPage < historyTotalPages;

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
        <>
          <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-darkSurface rounded-2xl p-8 shadow-lg">
            <h2 className="text-2xl font-semibold mb-2">
              Current Weekly Challenge
            </h2>

            <p className="text-gray-400 text-sm mb-6">
              Complete weekly goals to keep your momentum between battles.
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

              <div className="grid sm:grid-cols-2 gap-4 mb-6">
                <div className="rounded-lg bg-darkSurface p-4 border border-white/5">
                  <p className="text-gray-400 text-xs">Goal</p>
                  <p className="text-lg font-semibold mt-1">{formatBattleGoal(challenge)}</p>
                </div>

                <div className="rounded-lg bg-darkSurface p-4 border border-white/5">
                  <p className="text-gray-400 text-xs">Focus</p>
                  <p className="text-lg font-semibold mt-1">Consistency</p>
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
                {challenge?.isCompleted === true || challenge?.status === 'finished' ? 'Weekly Challenge' : 'Time Left'}
              </h2>

              <p className="text-4xl font-bold text-primary">
                {challenge?.isCompleted === true || challenge?.status === 'finished' ? 'Finished' : `${timeLeft.days}d ${timeLeft.hours}h ${timeLeft.minutes}m ${timeLeft.seconds}s`}
              </p>

              <p className="text-gray-400 text-sm mt-3">
                {challenge?.isCompleted === true || challenge?.status === 'finished' 
                  ? `Next challenge available in ${timeLeft.days}d ${timeLeft.hours}h ${timeLeft.minutes}m ${timeLeft.seconds}s`
                  : 'The weekly challenge resets at the end of the week.'}
              </p>
            </div>
          </div>
        </div>

          <div className="mt-6 bg-darkSurface rounded-2xl p-8 shadow-lg">
            <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-semibold">
                  Weekly Challenge History
                </h2>
                <p className="text-gray-400 text-sm mt-1">
                  {historyTotal} total - Page {historyPage} of {historyTotalPages}
                </p>
              </div>

              {historyTotalPages > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setHistoryPage((page) => Math.max(1, page - 1))}
                    disabled={!canGoToPreviousHistoryPage || historyLoading}
                    className="px-3 py-2 rounded-lg text-sm font-medium bg-white/10 text-white hover:bg-white/20 transition disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistoryPage((page) => Math.min(historyTotalPages, page + 1))}
                    disabled={!canGoToNextHistoryPage || historyLoading}
                    className="px-3 py-2 rounded-lg text-sm font-medium bg-primary text-white hover:bg-primaryDark transition disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>

            {historyLoading && <p className="text-gray-400 text-sm mb-4">Loading weekly challenges...</p>}

            <div className="grid md:grid-cols-2 xl:grid-cols-5 gap-4">
            {visibleWeeklyChallenges.map((item) => {
              const itemStatus = getChallengeStatus(item);
              const itemProgress = Math.round(Math.min(item.progression ?? 0, 1) * 100);

              return (
                <div
                  key={item.id}
                  className={`rounded-xl p-4 border ${item.finished ? "bg-green-500/10 border-green-500/30" : "bg-[#111827] border-white/10"}`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <p className="text-gray-400 text-xs">{formatWeekRange(item)}</p>
                      <h3 className="text-base font-semibold mt-1 capitalize">
                        {item.category === "battle" ? "Battle Goal" : item.category}
                      </h3>
                    </div>

                    <span className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${getStatusClasses(itemStatus)}`}>
                      {itemStatus}
                    </span>
                  </div>

                  <p className="text-gray-400 text-sm min-h-[2.5rem]">
                    {item.description}
                  </p>

                  <div className="mt-4">
                    <div className="flex justify-between mb-2 text-xs text-gray-300">
                      <span>{formatBattleGoal(item)}</span>
                      <span>{itemProgress}%</span>
                    </div>

                    <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-2 rounded-full ${item.finished ? "bg-green-500" : "bg-primary"}`}
                        style={{ width: `${itemProgress}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          </div>
        </>
      )}
    </main>
  );
}
