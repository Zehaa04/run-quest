import { useState } from "react";

export default function Game() {
  const [xp, setXp] = useState(20);
  const [level, setLevel] = useState(1);
  const [characters, setCharacters] = useState(["Warrior"]);
  const [newChar, setNewChar] = useState("");

  const gainXP = (amount) => {
    let newXP = xp + amount;
    let newLevel = level;

    if (newXP >= 100) {
      newLevel++;
      newXP -= 100;
    }

    setXp(newXP);
    setLevel(newLevel);
  };

  const addCharacter = () => {
    if (!newChar) return;
    setCharacters([...characters, newChar]);
    setNewChar("");
  };

  const deleteCharacter = (index) => {
    const updated = characters.filter((_, i) => i !== index);
    setCharacters(updated);
  };

  return (
    <div>
      <h1>Game Dashboard</h1>

      {/* STATS */}
      <div style={styles.card}>
        <h3>Stats</h3>
        <p>Level: {level}</p>
        <div style={styles.bar}>
          <div style={{ ...styles.fill, width: `${xp}%` }} />
        </div>
        <p>{xp} / 100 XP</p>
      </div>

      {/* ACTIONS */}
      <div style={styles.card}>
        <h3>Actions</h3>
        <button onClick={() => gainXP(30)}>Complete Activity (+30 XP)</button>
        <button onClick={() => gainXP(50)}>Fight Monster (+50 XP)</button>
        <button onClick={() => gainXP(10)}>Daily Bonus (+10 XP)</button>
      </div>

      {/* CHARACTERS */}
      <div style={styles.card}>
        <h3>Characters</h3>

        <input
          placeholder="New character name"
          value={newChar}
          onChange={(e) => setNewChar(e.target.value)}
        />
        <button onClick={addCharacter}>Create</button>

        <ul>
          {characters.map((c, i) => (
            <li key={i}>
              {c}
              <button onClick={() => deleteCharacter(i)}>Delete</button>
            </li>
          ))}
        </ul>
      </div>

      {/* IMAGE */}
      <div style={styles.card}>
        <h3>Battle Arena</h3>
        <div style={styles.image}>[ Monster Image ]</div>
      </div>
    </div>
  );
}

const styles = {
  card: {
    background: "#1f1f2e",
    padding: "15px",
    marginBottom: "15px",
    borderRadius: "8px",
  },
  bar: {
    height: "10px",
    background: "#333",
    margin: "10px 0",
  },
  fill: {
    height: "100%",
    background: "#00ff88",
  },
  image: {
    height: "120px",
    background: "#333",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
};