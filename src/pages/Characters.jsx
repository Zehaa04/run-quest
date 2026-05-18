import { Link } from "react-router-dom";

export default function Characters() {
  return (
    <div className="min-h-screen bg-darkBg text-white">

      <div className="flex">

        <aside className="w-64 min-h-screen bg-[#0b1220] border-r border-white/5 p-6 hidden lg:block">

          <h1 className="text-2xl font-bold text-primary mb-10">
            RunQuest
          </h1>

          <nav className="space-y-2">

            <SidebarItem
              text="Dashboard"
              to="/dashboard"
            />

            <SidebarItem
              text="Activities"
              to="/activities"
            />

            <SidebarItem
              text="Characters"
              to="/characters"
              active
            />

            <SidebarItem
              text="Monsters"
              to="/monsters"
            />

            <SidebarItem
              text="Challenges"
              to="/challenges"
            />
            
            <SidebarItem text="Weekly Challenge" to="/weekly-challenge"/>

            <SidebarItem
              text="Profile"
              to="/profile"
            />

          </nav>

        </aside>

        <main className="flex-1 p-8">

          <div className="flex justify-between items-start mb-10">

            <div>

              <p className="text-textSecondary text-sm">
                Home / Characters
              </p>

              <h1 className="text-5xl font-bold mt-2">
                Ranger
              </h1>

              <p className="text-accent text-lg mt-2">
                Level 8
              </p>

            </div>

            <Link
              to="/characters"
              className="bg-primary hover:bg-primaryDark px-4 py-2 rounded-lg text-sm font-medium transition"
            >
              Edit
            </Link>

          </div>

          <div className="mb-10">

            <div className="flex justify-between mb-2 text-sm text-gray-300">
              <span>XP Progress</span>
              <span>3450 / 4200 XP</span>
            </div>

            <div className="w-full bg-gray-700 h-3 rounded-full overflow-hidden">
              <div className="bg-accent h-3 w-4/5 rounded-full"></div>
            </div>

          </div>

          <div className="grid lg:grid-cols-3 gap-6 mb-6">

            <div className="lg:col-span-2 bg-darkSurface rounded-2xl p-8 shadow-lg">

              <h2 className="text-2xl font-semibold mb-8">
                Attributes & Stats
              </h2>

              <div className="grid md:grid-cols-3 gap-8">

                <StatGroup
                  title="Attributes"
                  stats={[
                    ["Strength", "14"],
                    ["Dexterity", "18"],
                    ["Constitution", "15"],
                    ["Intelligence", "12"],
                    ["Wisdom", "16"],
                    ["Charisma", "10"],
                  ]}
                />

                <StatGroup
                  title="Combat"
                  stats={[
                    ["HP", "120 / 120"],
                    ["Attack", "22"],
                    ["Defense", "18"],
                    ["Speed", "6.5 m/s"],
                    ["Stamina", "85 / 100"],
                    ["Crit Chance", "12%"],
                  ]}
                />

                <StatGroup
                  title="Progress"
                  stats={[
                    ["Level", "8"],
                    ["XP", "3450 / 4200"],
                    ["Distance", "256 km"],
                    ["Total Runs", "32"],
                    ["Quests", "24 / 48"],
                  ]}
                />

              </div>

            </div>

            <div className="bg-darkSurface rounded-2xl p-6 shadow-lg">

              <h2 className="text-2xl font-semibold mb-4">
                Character
              </h2>

              <img
                src="/character.jpg"
                alt="character"
                className="w-full h-[500px] object-cover rounded-xl border border-white/10"
              />

            </div>

          </div>

          <div className="grid lg:grid-cols-2 gap-6">

            <div className="bg-darkSurface rounded-2xl p-6 shadow-lg">

              <h2 className="text-2xl font-semibold mb-6">
                Equipment
              </h2>

              <div className="grid grid-cols-5 gap-4">

                <EquipmentItem image="/bow.jpg" />
                <EquipmentItem image="/hood.jpg" />
                <EquipmentItem image="/arrows.jpg" />
                <EquipmentItem image="/ring.jpg" />
                <EquipmentItem image="/bag.jpg" />

              </div>

            </div>

            <div className="bg-darkSurface rounded-2xl p-6 shadow-lg">

              <h2 className="text-2xl font-semibold mb-6">
                Recent Activity
              </h2>

              <div className="space-y-4 text-gray-300">

                <ActivityItem
                  text="Completed Quest: Defeat the Goblin"
                  time="2 hours ago"
                />

                <ActivityItem
                  text="Completed Run: 6.2 km"
                  time="5 hours ago"
                />

                <ActivityItem
                  text="Leveled Up to Level 8"
                  time="2 days ago"
                />

                <ActivityItem
                  text="Earned Achievement: Trail Explorer"
                  time="5 days ago"
                />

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

function StatGroup({ title, stats }) {
  return (
    <div>

      <h3 className="text-accent font-semibold mb-4 uppercase tracking-wide">
        {title}
      </h3>

      <div className="space-y-3">

        {stats.map(([name, value]) => (
          <div
            key={name}
            className="flex justify-between border-b border-white/5 pb-2"
          >
            <span className="text-gray-300">
              {name}
            </span>

            <span className="font-semibold">
              {value}
            </span>
          </div>
        ))}

      </div>

    </div>
  );
}

function EquipmentItem({ image }) {
  return (
    <div className="bg-[#111827] rounded-xl p-2 border border-white/10 hover:border-primary transition">
      <img
        src={image}
        alt="equipment"
        className="w-full h-24 object-cover rounded-lg"
      />
    </div>
  );
}

function ActivityItem({ text, time }) {
  return (
    <div className="flex justify-between border-b border-white/5 pb-3">
      <span>{text}</span>
      <span className="text-sm text-gray-500">{time}</span>
    </div>
  );
}