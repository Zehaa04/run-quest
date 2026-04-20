export default function Profile() {
  return (
    <div>
      <h1>Profile</h1>

      <div style={styles.card}>
        <h3>User Info</h3>
        <p>Username: demo_user</p>
        <p>Email: demo@mail.com</p>
      </div>

      <div style={styles.card}>
        <h3>Progress</h3>
        <p>Total Distance: 42 km</p>
        <p>Activities: 12</p>
      </div>

      <div style={styles.card}>
        <h3>Achievements</h3>
        <ul>
          <li>First Run</li>
          <li>10km Completed</li>
          <li>Monster Slayer</li>
        </ul>
      </div>

      <div style={styles.image}>[ Avatar Image ]</div>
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
  image: {
    height: "120px",
    background: "#333",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
};