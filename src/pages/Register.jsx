import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Register.css";

export default function Register() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleRegister(event) {
    event.preventDefault();
    setError("");

    const registerData = {
      username,
      password,
    };

    try {
      const response = await fetch("http://127.0.0.1:4010/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registerData),
      });

      if (!response.ok) {
        throw new Error("Registration failed");
      }

      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      setError("Registration failed. Please check your details and try again.");
    }
  }

  return (
    <div className="page">
      <div className="outerCard">
        <h1 className="title text-2xl font-bold">RunQuest</h1>

        <div className="card">
          <h2>Create your account</h2>

          <form id="registerForm" onSubmit={handleRegister}>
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
          </form>

          <div className="bg-primary px-4 py-2 border rounded">
            <button type="submit" form="registerForm">Register</button>
          </div>

          <p className="mt-4">Already have an account?</p>
          <Link to="/login">Log in</Link>
        </div>
      </div>
    </div>
  );
}
