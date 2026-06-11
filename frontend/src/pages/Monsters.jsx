import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { API_URL } from "../config";

export default function Monsters() {

  const [monsters, setMonsters] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/monsters`)
      .then((res) => res.json())
      .then((data) => {
        setMonsters(data);
      })
      .catch((err) => {
        console.error(err);
      });
  }, []);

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
            <SidebarItem text="Weekly Challenge" to="/weekly-challenge" />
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
              View all monsters from your adventure.
            </p>

          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

            {monsters.map((monster) => (

              <MonsterCard
                key={monster.id}
                name={monster.name}
                image={monster.image}
                id={monster.id}
              />

            ))}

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

function MonsterCard({ name, image, id }) {
  return (
    <div className="bg-darkSurface rounded-2xl overflow-hidden border border-white/10 hover:border-primary transition shadow-lg">

      <div className="h-64 bg-black flex items-center justify-center overflow-hidden">

        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover"
        />

      </div>

      <div className="p-5">

        <h2 className="text-2xl font-semibold mb-2">
          {name}
        </h2>

        <p className="text-sm text-gray-400 mb-4">
          Monster ID: {id}
        </p>

        <button className="w-full bg-primary hover:bg-primaryDark transition rounded-lg py-2 font-medium">
          View Monster
        </button>

      </div>

    </div>
  );
}