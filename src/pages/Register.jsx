import './Register.css';
import { useState } from "react";
import { useNavigate } from "react-router-dom";
export default function Page() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  async function Register(event){
    event.preventDefault();
    const form = event.target;
    const data = {
      username: username,
      password: password
    };
    fetch("http://127.0.0.1:4010/users", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)

    }) 
    .then(response => {
      if (response.ok) {
        
      } else {
        throw new Error("Register fehlgeschlagen");
      }
    })
    .then(data =>  {
      navigate("/dashboard");

    });
  }

  return  (
    
    <div className="page">
      <div className="outerCard" >
        <h1 className="Titel text-2xl font-bold">RunQuest</h1>
        <div className="card">
          <h2>Willkommen zurück!</h2>
          <form id="register" onSubmit={Register}>
          <input name="username" value={username} onChange={(e) => setUsername(e.target.value)} p placeholder="Abenteurer123" />
          <input name="password" value={password} onChange={(e) => setPassword(e.target.value)}  type="password" placeholder="••••••" />
          </form>
            <div className="bg-primary px-4 py-2 border rounded">
            <button type="submit" form="register">Register</button>
          </div>
        </div>
      </div>
    </div>
   ); 
}
