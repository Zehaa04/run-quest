import { useState } from "react";
import Home from "./pages/Home";
import Game from "./pages/Game";
import Profile from "./pages/Profile";

export default function App() {
  const [page, setPage] = useState("home");

  return (
    <div style={styles.page}>
      <nav style={styles.nav}>
        <button onClick={() => setPage("home")}>Home</button>
        <button onClick={() => setPage("game")}>Game</button>
        <button onClick={() => setPage("profile")}>Profile</button>
      </nav>

      {page === "home" && <Home />}
      {page === "game" && <Game />}
      {page === "profile" && <Profile />}
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#12121c",
    color: "white",
    padding: "20px",
  },
  nav: {
    display: "flex",
    gap: "10px",
    marginBottom: "20px",
  },
};