import { Link } from "react-router-dom";

const FEATURES = [
  {
    number: "01",
    title: "Import real activities",
    text: "Connect Strava and bring your latest runs directly into RunQuest.",
  },
  {
    number: "02",
    title: "Build your hero",
    text: "Choose a race and class, then shape a character around your progress.",
  },
  {
    number: "03",
    title: "Advance the story",
    text: "Complete challenges, reach new battles and move through your roadmap.",
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#07101d] text-white">
      <section className="relative isolate min-h-[86svh] overflow-hidden bg-[url('/runquest-hero.jpg')] bg-cover bg-[68%_center] md:bg-center">
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#07101d] via-[#07101d]/90 to-[#07101d]/10" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#07101d] via-transparent to-black/20" />

        <div className="mx-auto flex min-h-[86svh] w-full max-w-7xl flex-col px-5 sm:px-8 lg:px-10">
          <nav className="flex items-center justify-between border-b border-white/10 py-5 sm:py-6">
            <Link to="/" className="text-xl font-bold text-white sm:text-2xl">
              Run<span className="text-primary">Quest</span>
            </Link>

            <Link
              to="/login"
              className="rounded-lg border border-white/20 bg-black/20 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-primary hover:bg-primary"
            >
              Sign in
            </Link>
          </nav>

          <div className="flex flex-1 items-center py-12 sm:py-16">
            <div className="max-w-2xl">
              <p className="mb-5 text-sm font-semibold uppercase tracking-[0.18em] text-orange-300">
                Your fitness. Your adventure.
              </p>

              <h1 className="text-6xl font-bold leading-none text-white sm:text-7xl lg:text-8xl">
                RunQuest
              </h1>

              <p className="mt-6 max-w-xl text-2xl font-semibold leading-tight text-white sm:text-3xl">
                Every run moves the story forward.
              </p>

              <p className="mt-5 max-w-xl text-base leading-7 text-gray-300 sm:text-lg">
                Import your Strava activities, grow a fantasy character and turn
                real distance into battles, challenges and lasting progress.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/login"
                  className="rounded-lg bg-primary px-6 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-primaryDark"
                >
                  Start with Google
                </Link>

                <a
                  href="#how-it-works"
                  className="rounded-lg border border-white/20 bg-white/5 px-6 py-3.5 text-center text-sm font-semibold text-white backdrop-blur-sm transition hover:border-white/40 hover:bg-white/10"
                >
                  See how it works
                </a>
              </div>

              <p className="mt-6 text-sm text-gray-400">
                Google sign-in. Strava activity sync. No password required.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-t border-white/10 bg-[#07101d] py-16 sm:py-20">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              From activity to progress
            </p>
            <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
              Your training becomes part of the game.
            </h2>
          </div>

          <div className="mt-10 grid gap-px overflow-hidden rounded-lg border border-white/10 bg-white/10 md:grid-cols-3">
            {FEATURES.map((feature) => (
              <Feature key={feature.number} {...feature} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function Feature({ number, title, text }) {
  return (
    <article className="bg-[#0c1727] p-6 transition hover:bg-[#111f32] sm:p-8">
      <span className="text-sm font-bold text-primary">{number}</span>
      <h3 className="mt-5 text-xl font-semibold text-white">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-gray-400">{text}</p>
    </article>
  );
}
