import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleLogin(event) {
    event.preventDefault();
    setError("");

    const loginData = {
      username,
      password,
    };

    try {
      const response = await fetch("http://127.0.0.1:4010/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginData),
      });

      if (!response.ok) {
        throw new Error("Login failed");
      }

      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      setError("Login failed. Please check your credentials and try again.");
    }
  }

  return (
    <div className="page">
      <div className="outerCard">
        <h1 className="title text-2xl font-bold">RunQuest</h1>

        <div className="card">
          <h2>Welcome back!</h2>

          <form id="loginForm" onSubmit={handleLogin}>
            <input
              name="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Adventurer123"
            />

            <input
              name="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              placeholder="Password"
            />

            {error ? (
              <p className="text-sm text-red-600">
                {error}
              </p>
            ) : null}

            <div className="bg-primary px-4 py-2 border rounded">
              <button type="submit">Log In</button>
            </div>
          </form>

          <a href="#">Forgot password?</a>

          <div className="divider">Or continue with:</div>

          <div className="socials">
            <button type="button">A</button>
            <button type="button">G</button>
            <button type="button">Apple</button>
          </div>
        </div>

        <p>New here?</p>
        <Link to="/register">Create an account</Link>
      </div>
    </div>
  );
}
