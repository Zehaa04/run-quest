import { useEffect, useState } from "react";
import { API_URL } from "../config";

export default function Monsters() {
  const [monsters, setMonsters] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/monsters`)
      .then((res) => res.json())
      .then((data) => {
        setMonsters(Array.isArray(data) ? data : data.results || []);
      })
      .catch((err) => {
        console.error(err);
      });
  }, []);

  return (
    <>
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
            key={monster.index || monster.id || monster.name}
            name={monster.name}
            image={monster.image}
            id={monster.index || monster.id}
          />
        ))}
      </div>
    </>
  );
}

function MonsterCard({ name, image, id }) {
  return (
    <div className="bg-darkSurface rounded-2xl overflow-hidden border border-white/10 hover:border-primary transition shadow-lg">
      <div className="h-64 bg-black flex items-center justify-center overflow-hidden">
        {image ? (
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="px-4 text-center text-sm text-gray-500">
            No image available
          </span>
        )}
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
