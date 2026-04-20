export default function Home() {
  return (
    <div>
      <h1>FitQuest</h1>
      <p>Turn your real-life fitness into a fantasy RPG.</p>

      <div style={styles.hero}>
        <div style={styles.imagePlaceholder}>[ Game Image ]</div>
        <div>
          <h3>Features</h3>
          <ul>
            <li>Track your activities</li>
            <li>Gain XP and level up</li>
            <li>Fight monsters</li>
            <li>Unlock rewards</li>
          </ul>
        </div>
      </div>

      <button style={styles.button}>Start Adventure</button>
    </div>
  );
}

const styles = {
  hero: {
    display: "flex",
    gap: "20px",
    marginTop: "20px",
    marginBottom: "20px",
  },
  imagePlaceholder: {
    width: "200px",
    height: "120px",
    background: "#333",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  button: {
    padding: "10px",
    background: "#6c63ff",
    border: "none",
    color: "white",
    cursor: "pointer",
  },
};