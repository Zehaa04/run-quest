import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* HERO AREA */}
      <div className="relative">

        {/* overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-transparent z-0"></div>

        {/* HERO CONTENT */}
        <div className="relative z-10 max-w-7xl mx-auto px-8 pt-24 pb-40 text-white">

          {/* NAVBAR */}
          <div className="flex justify-between items-center mb-16">
            <h1 className="text-2xl font-bold">RunQuest</h1>

            <div className="flex gap-4">
              <Link to="/login" className="px-4 py-2 border rounded">Log In</Link>
              <Link to="/register" className="px-4 py-2 bg-primary rounded">Sign Up</Link>
            </div>
          </div>

          {/* HERO TEXT */}
          <div className="max-w-xl">
            <h1 className="text-5xl font-bold leading-tight">
              Turn Your Run into an{" "}
              <span className="text-primary">Epic Adventure</span>
            </h1>

            <p className="mt-6 text-lg text-gray-200">
              Connect your workouts with fantasy quests, level up your character,
              and defeat monsters.
            </p>

            <div className="mt-8 flex gap-4">
              <Link className="bg-primary px-6 py-3 rounded">
                Get Started
              </Link>

              <button className="bg-white text-black px-6 py-3 rounded">
                Connect Strava
              </button>
            </div>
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

            <Card title="Sync Workouts" text="Connect Strava and track your runs" />
            <Card title="Choose Quests" text="Build your hero and pick missions" />
            <Card title="Battle Monsters" text="Turn runs into battles and earn rewards" />

          </div>
        </section>

      </div>
    </div>
  );
}

function Card({ title, text }) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition">
      <h3 className="font-semibold text-lg mb-2">{title}</h3>
      <p className="text-textSecondary">{text}</p>
    </div>
  );
}
