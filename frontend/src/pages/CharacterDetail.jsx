import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiFetch, apiFetchJson } from "../utils/api";

const characterImageModules = import.meta.glob("../assets/characters/*.png", {
  eager: true,
  import: "default",
});
const characterImages = Object.fromEntries(
    Object.entries(characterImageModules).map(([path, src]) => [
      path.split("/").pop(),
      src,
    ])
);

export default function CharacterDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = id === "new";

  const [character, setCharacter] = useState(null);
  const [races, setRaces] = useState([]);
  const [classes, setClasses] = useState([]);

  const [form, setForm] = useState({ name: "", sex: "male", race: "", class: "" });
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      apiFetchJson("/races"),
      apiFetchJson("/classes"),
    ])
        .then(([raceData, classData]) => {
          setRaces(raceData.results || []);
          setClasses(classData.results || []);
        })
        .catch((err) => {
          console.error(err);
          setError("Rassen/Klassen konnten nicht geladen werden.");
        });
  }, []);

  useEffect(() => {
    if (isNew) {
      return;
    }

    apiFetchJson(`/characters/${id}`)
        .then((data) => {
          setCharacter(data);
          setForm({
            name: data.name,
            sex: data.sex,
            race: data.race,
            class: data.class,
          });
        })
        .catch((err) => {
          console.error(err);
          setError("Charakter konnte nicht geladen werden.");
        })
        .finally(() => {
          setLoading(false);
        });
  }, [id, isNew]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      if (isNew) {
        const created = await apiFetchJson("/characters", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        navigate(`/characters/${created.id}`);
      } else {
        const updated = await apiFetchJson(`/characters/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
        setCharacter(updated);
      }
    } catch (err) {
      console.error(err);
      setError("Speichern fehlgeschlagen.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Diesen Charakter wirklich löschen?")) {
      return;
    }

    try {
      await apiFetch(`/characters/${id}`, { method: "DELETE" });
      navigate("/characters");
    } catch (err) {
      console.error(err);
      setError("Löschen fehlgeschlagen.");
    }
  }

  async function handleActivate() {
    setSaving(true);
    setError("");

    try {
      const updated = await apiFetchJson(`/characters/${id}/activate`, {
        method: "POST",
      });
      setCharacter(updated);
    } catch (err) {
      console.error(err);
      setError("Aktivieren fehlgeschlagen.");
    } finally {
      setSaving(false);
    }
  }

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
              <SidebarItem text="Characters" to="/characters" active />
              <SidebarItem text="Monsters" to="/monsters" />
              <SidebarItem text="Roadmap" to="/roadmap" />
              <SidebarItem text="Challenges" to="/challenges" />
              <SidebarItem text="Weekly Challenge" to="/weekly-challenge" />
              <SidebarItem text="Profile" to="/profile" />
            </nav>
          </aside>

          <main className="flex-1 p-8">
            <div className="mb-10">
              <p className="text-textSecondary text-sm">
                <Link to="/characters" className="hover:text-white">
                  Home / Characters
                </Link>
                {" / "}
                {isNew ? "New" : character?.name || "..."}
              </p>
              <h1 className="text-5xl font-bold mt-2">
                {isNew ? "Create Character" : "Character Details"}
              </h1>
            </div>

            {loading && <p className="text-gray-400">Loading character...</p>}
            {error && (
                <p className="mb-4 rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-400">
                  {error}
                </p>
            )}

            {!loading && (
                <div className="bg-darkSurface rounded-2xl p-8 shadow-lg grid md:grid-cols-2 gap-8 items-start">
                  {!isNew && character?.image && characterImages[character.image] && (
                      <img
                          src={characterImages[character.image]}
                          alt={character.name}
                          className="w-full aspect-square object-cover rounded-xl border border-white/10"
                      />
                  )}

                  <form
                      onSubmit={handleSubmit}
                      className={`space-y-5 ${
                          isNew || !character?.image || !characterImages[character.image]
                              ? "md:col-span-2"
                              : ""
                      }`}
                  >
                    <Field label="Name">
                      <input
                          type="text"
                          name="name"
                          value={form.name}
                          onChange={handleChange}
                          required
                          className="w-full bg-[#111827] border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                      />
                    </Field>

                    <Field label="Sex">
                      <select
                          name="sex"
                          value={form.sex}
                          onChange={handleChange}
                          className="w-full bg-[#111827] border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                      >
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                      </select>
                    </Field>

                    <Field label="Race">
                      <select
                          name="race"
                          value={form.race}
                          onChange={handleChange}
                          required
                          className="w-full bg-[#111827] border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                      >
                        <option value="" disabled>
                          Select a race
                        </option>
                        {races.map((race) => (
                            <option key={race.index} value={race.index}>
                              {race.name}
                            </option>
                        ))}
                      </select>
                    </Field>

                    <Field label="Class">
                      <select
                          name="class"
                          value={form.class}
                          onChange={handleChange}
                          required
                          className="w-full bg-[#111827] border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                      >
                        <option value="" disabled>
                          Select a class
                        </option>
                        {classes.map((cls) => (
                            <option key={cls.index} value={cls.index}>
                              {cls.name}
                            </option>
                        ))}
                      </select>
                    </Field>

                    {!isNew && (
                        <div className="flex items-center gap-6 text-sm text-gray-400">
                          <div className="flex items-center gap-3">
                            <span>Status:</span>
                            <span className={character?.active ? "text-green-400" : "text-gray-400"}>
                        {character?.active ? "Active" : "Inactive"}
                      </span>
                          </div>

                          {character?.roadmap_level != null && (
                              <div className="flex items-center gap-3">
                                <span>Roadmap Level:</span>
                                <span className="text-white font-semibold">{character.roadmap_level}</span>
                              </div>
                          )}
                        </div>
                    )}

                    <div className="flex flex-wrap gap-3 pt-4">
                      <button
                          type="submit"
                          disabled={saving}
                          className="bg-primary hover:bg-primaryDark disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-medium transition"
                      >
                        {isNew ? "Create" : "Save Changes"}
                      </button>

                      {!isNew && !character?.active && (
                          <button
                              type="button"
                              onClick={handleActivate}
                              disabled={saving}
                              className="bg-accent/20 text-accent hover:bg-accent/30 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-medium transition"
                          >
                            Set as Active
                          </button>
                      )}

                      {!isNew && (
                          <button
                              type="button"
                              onClick={handleDelete}
                              className="bg-red-500/10 text-red-400 hover:bg-red-500/20 px-4 py-2 rounded-lg text-sm font-medium transition"
                          >
                            Delete
                          </button>
                      )}

                      <Link
                          to="/characters"
                          className="px-4 py-2 rounded-lg text-sm font-medium text-gray-300 hover:text-white transition"
                      >
                        Cancel
                      </Link>
                    </div>
                  </form>
                </div>
            )}
          </main>
        </div>
      </div>
  );
}

function Field({ label, children }) {
  return (
      <div>
        <label className="block text-sm text-gray-400 mb-2">
          {label}
        </label>
        {children}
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