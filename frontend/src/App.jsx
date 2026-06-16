import { BrowserRouter, Routes, Route } from "react-router-dom";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AuthCallback from "./pages/AuthCallback";

import Dashboard from "./pages/Dashboard";
import Activities from "./pages/Activities";
import Characters from "./pages/Characters";
import Monsters from "./pages/Monsters";
import Challenges from "./pages/Challenges";
import Profile from "./pages/Profile";
import WeeklyChallenge from "./pages/WeeklyChallenge";
import CharacterDetail from "./pages/CharacterDetail.jsx";
import Roadmap from "./pages/Roadmap.jsx";
import LogoutButton from "./components/LogoutButton.jsx";

export default function App() {
  return (
      <BrowserRouter>
        <LogoutButton />

        <Routes>

          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/auth/callback" element={<AuthCallback />} />

          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/activities" element={<Activities />} />
          <Route path="/characters" element={<Characters />} />
          <Route path="/characters/:id" element={<CharacterDetail />} />
          <Route path="/monsters" element={<Monsters />} />
          <Route path="/roadmap" element={<Roadmap />} />
          <Route path="/challenges" element={<Challenges />} />
          <Route path="/weekly-challenge" element={<WeeklyChallenge />} />
          <Route path="/profile" element={<Profile />} />

        </Routes>

      </BrowserRouter>
  );
}