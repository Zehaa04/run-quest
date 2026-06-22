import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

function getTimeUntilNextMonday() {
  const now = new Date();

  const nextMonday = new Date(now);
  const day = now.getDay(); // Sunday = 0, Monday = 1

  const daysUntilMonday = day === 1 ? 7 : (8 - day) % 7;

  nextMonday.setDate(now.getDate() + daysUntilMonday);
  nextMonday.setHours(0, 0, 0, 0);

  const diff = nextMonday - now;

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export default function WeeklyChallenge() {
  const [timeLeft, setTimeLeft] = useState(() => getTimeUntilNextMonday());

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(getTimeUntilNextMonday());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <main className="flex-1 p-8">
      <div className="mb-10">
        <p className="text-textSecondary text-sm">
          Home / Weekly Challenge
        </p>

        <h1 className="text-5xl font-bold mt-2">
          Weekly Challenge (Preview)
        </h1>

        <p className="text-gray-400 mt-3">
          A weekly preview goal to keep you motivated between boss fights.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-darkSurface rounded-2xl p-8 shadow-lg">
          <h2 className="text-2xl font-semibold mb-2">
            Current Weekly Challenge
          </h2>

          <p className="text-gray-400 text-sm mb-6">
            Weekly challenges are planned as an additional motivation feature and are currently shown as a static preview.
          </p>

          <div className="bg-[#111827] rounded-xl p-6 border border-white/10">
            <div className="flex justify-between items-start gap-4 mb-5">
              <div>
                <h3 className="text-2xl font-semibold">
                  Weekly Motivation Goal
                </h3>

                <p className="text-gray-400 text-sm mt-2">
                  Stay active this week and try to complete at least one run. Weekly challenges are currently displayed as a preview feature.
                </p>
              </div>

              <span className="text-xs px-3 py-1 rounded-full bg-yellow-500/20 text-yellow-400 whitespace-nowrap">
                Preview
              </span>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 mb-6">
              <div className="rounded-lg bg-darkSurface p-4 border border-white/5">
                <p className="text-gray-400 text-xs">Goal</p>
                <p className="text-lg font-semibold mt-1">1 Run</p>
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

            <Link
              to="/activities"
              className="block w-full text-center px-4 py-2 rounded-lg text-sm font-medium bg-primary text-white hover:bg-primaryDark transition"
            >
              View Activities
            </Link>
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
    </main>
  );
}