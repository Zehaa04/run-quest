import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* HERO AREA */}
      <div className="relative min-h-screen">
        {/* OVERLAY */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-transparent z-0"></div>

        {/* HERO CONTENT */}
        <div className="relative z-10 max-w-7xl mx-auto px-8 pt-24 pb-40 text-white">
          {/* NAVBAR */}
          <div className="flex justify-between items-center mb-20">
            <h1 className="text-2xl font-bold">
              RunQuest
            </h1>

            <Link
              to="/login"
              className="px-5 py-2 bg-primary rounded-lg font-semibold hover:opacity-90 transition"
            >
              Continue with Google
            </Link>
          </div>

          {/* HERO TEXT */}
          <div className="max-w-2xl">
            <h1 className="text-5xl md:text-6xl font-bold leading-tight">
              Turn Your Run into an{" "}
              <span className="text-primary">
                Epic Adventure
              </span>
            </h1>

            <p className="mt-6 text-lg text-gray-200 max-w-xl">
              Connect your workouts with fantasy quests, level up your character,
              and turn every run into a new challenge.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <Link
                to="/login"
                className="bg-primary px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition text-center"
              >
                Start Your Adventure
              </Link>

              <button
                type="button"
                disabled
                className="bg-white text-black px-6 py-3 rounded-lg font-semibold opacity-80 cursor-not-allowed"
              >
                Strava Integration Coming Soon
              </button>
            </div>

            <p className="mt-6 text-sm text-gray-300">
              Sign in with your Google account. New users are created automatically.
            </p>
          </div>
        </div>

        {/* FADE */}
        <div className="absolute bottom-0 w-full h-40 bg-gradient-to-b from-transparent to-bgLight"></div>
      </div>

      {/* LIGHT SECTION */}
      <div className="bg-bgLight text-textPrimary py-20">
        <section className="max-w-6xl mx-auto px-8 text-center">
          <h2 className="text-3xl font-bold mb-12">
            How it works
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            <Card
              title="Sign in with Google"
              text="Use your Google account to access RunQuest quickly and securely"
            />

            <Card
              title="Choose Quests"
              text="Build your hero, select missions, and start your personal adventure"
            />

            <Card
              title="Track Progress"
              text="Complete challenges, earn rewards, and improve your running routine"
            />
          </div>
        </section>
      </div>
    </div>
  );
}

function Card({ title, text }) {
  return (
    <div className="bg-white rounded-2xl p-8 shadow-md hover:shadow-xl transition duration-300">
      <h3 className="font-semibold text-xl mb-3">
        {title}
      </h3>

      <p className="text-textSecondary">
        {text}
      </p>
    </div>
  );
}