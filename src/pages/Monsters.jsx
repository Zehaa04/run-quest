import { Link } from "react-router-dom";

export default function Page() {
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
            <SidebarItem text="Monsters" to="/monsters" active />
            <SidebarItem text="Challenges" to="/challenges" />
            <SidebarItem text="Weekly Challenge" to="/weekly-challenge"/>
            <SidebarItem text="Profile" to="/profile" />
          </nav>
        </aside>

        <main className="flex-1 p-8">
          <div className="mb-10">
            <p className="text-textSecondary text-sm">
              Home / Monsters
            </p>

            <h1 className="text-5xl font-bold mt-2">
              Monsters
            </h1>

            <p className="text-gray-400 mt-3">
              View your defeated monsters and see what might await you next.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-darkSurface rounded-2xl p-8 shadow-lg">
              <h2 className="text-2xl font-semibold mb-2">
                Your Journey
              </h2>

              <p className="text-gray-400 text-sm mb-8">
                Each defeated monster marks your progress through the storyline.
              </p>

              <div className="space-y-6">
                
                <JourneyItem
                  level="Level 3"
                  monster="Forest Wyvern"
                  status="Current"
                  image="/monster.jpg"
                  date="Current battle"
                  current
                />

                <JourneyItem
                  level="Level 2"
                  monster="Orc Warrior"
                  status="Defeated"
                  image="/monster.jpg"
                  date="Defeated on May 08, 2026 at 18:42"
                  completed
                />

                <JourneyItem
                  level="Level 1"
                  monster="Goblin"
                  status="Defeated"
                  image="/monster.jpg"
                  date="Defeated on May 05, 2026 at 20:15"
                  completed
                />

               

              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-darkSurface rounded-2xl p-6 shadow-lg">
                <h2 className="text-2xl font-semibold mb-6">
                  Current Monster
                </h2>

                <img
                  src="/monster.jpg"
                  alt="current monster"
                  className="w-full h-64 object-cover rounded-xl border border-white/10 mb-5"
                />

                <h3 className="text-xl font-semibold">
                  Forest Wyvern
                </h3>

                <p className="text-gray-300 text-sm mt-2 mb-5">
                  This monster is your current opponent. Complete the required challenges to defeat it.
                </p>

                <div className="flex justify-between mb-2 text-sm text-gray-300">
                  <span>Battle Progress</span>
                  <span>1 / 2</span>
                </div>

                <div className="w-full bg-gray-700 h-3 rounded-full overflow-hidden">
                  <div className="bg-primary h-3 w-1/2 rounded-full"></div>
                </div>
              </div>

              <div className="bg-darkSurface rounded-2xl p-6 shadow-lg">
                <h2 className="text-2xl font-semibold mb-6">
                  Upcoming Monsters
                </h2>

                <div className="space-y-4">
                  <UpcomingMonster
                    level="Level 4"
                    name="Dark Knight"
                    image="/monster.jpg"
                  />

                  <UpcomingMonster
                    level="Level 5"
                    name="Lich King"
                    image="/monster.jpg"
                  />

                  <UpcomingMonster
                    level="Level 6"
                    name="Stone Golem"
                    image="/monster.jpg"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-darkSurface rounded-2xl p-8 shadow-lg mt-6">
            <h2 className="text-2xl font-semibold mb-6">
              Monster Collection
            </h2>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <MonsterCard
                name="Goblin"
                status="Defeated"
                image="/monster.jpg"
                completed
              />

              <MonsterCard
                name="Orc Warrior"
                status="Defeated"
                image="/monster.jpg"
                completed
              />

              <MonsterCard
                name="Forest Wyvern"
                status="Current"
                image="/monster.jpg"
                current
              />

              <MonsterCard
                name="Dark Knight"
                status="Locked"
                image="/monster.jpg"
                locked
              />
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

function JourneyItem({ level, monster, status, image, date, completed, current, locked }) {
  return (
    <div className="flex items-center gap-5">
      <div
        className={`w-16 h-16 rounded-full border-4 overflow-hidden shrink-0 ${
          completed
            ? "border-green-500"
            : current
            ? "border-primary"
            : "border-gray-600 grayscale opacity-60"
        }`}
      >
        <img
          src={image}
          alt={monster}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex-1 border-b border-white/5 pb-5">
        <div className="flex justify-between items-center gap-4">
          <div>
            <h3 className="text-lg font-semibold">
              {level}
            </h3>

            <p className="text-gray-300">
              {monster}
            </p>

            <p className="text-gray-500 text-sm mt-1">
              {date}
            </p>
          </div>

          <span
            className={`text-xs px-3 py-1 rounded-full whitespace-nowrap ${
              completed
                ? "bg-green-500/20 text-green-400"
                : current
                ? "bg-primary/20 text-primary"
                : "bg-gray-700 text-gray-400"
            }`}
          >
            {status}
          </span>
        </div>
      </div>
    </div>
  );
}

function UpcomingMonster({ level, name, image }) {
  return (
    <div className="flex items-center gap-4 bg-[#111827] rounded-xl p-3 border border-white/10">
      <div className="w-14 h-14 rounded-lg overflow-hidden grayscale opacity-70">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover"
        />
      </div>

      <div>
        <p className="text-sm text-gray-400">
          {level}
        </p>

        <h3 className="font-semibold">
          {name}
        </h3>
      </div>
    </div>
  );
}

function MonsterCard({ name, status, image, completed, current, locked }) {
  return (
    <div
      className={`bg-[#111827] rounded-xl overflow-hidden border transition ${
        completed
          ? "border-green-500/40"
          : current
          ? "border-primary/60"
          : "border-white/10"
      }`}
    >
      <img
        src={image}
        alt={name}
        className={`w-full h-40 object-cover ${locked ? "grayscale opacity-60" : ""}`}
      />

      <div className="p-4">
        <h3 className="font-semibold">
          {name}
        </h3>

        <p
          className={`text-sm mt-1 ${
            completed
              ? "text-green-400"
              : current
              ? "text-primary"
              : "text-gray-400"
          }`}
        >
          {status}
        </p>
      </div>
    </div>
  );
}