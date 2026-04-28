import './Login.css';
import { useState } from "react";
import { useNavigate } from "react-router-dom";
export default function Page() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  async function Login(event){
    console.log("login aktivated");

    event.preventDefault();
    const form = event.target;
    const data = {
      username: username,
      password: password
    };
    fetch("http://127.0.0.1:4010/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)

    }) 
    .then(response => {
      if (response.ok) {
        //return response.json();
      } else {
        throw new Error("Login fehlgeschlagen");
      }
    })
    .then(data =>  {
      console.log(data);
      navigate("/dashboard");

    });
  }
  return (
    
    <div className="page">
      <div className="outerCard" >
        <h1 className="Titel text-2xl font-bold">RunQuest</h1>
        <div className="card">

          <h2>Willkommen zurück!</h2>
          <form id="LoginForm" onSubmit={Login}>
          <input name="username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Abenteurer123" />
          <input name="password" value={password} onChange={(e) => setPassword(e.target.value)}  type="password" placeholder="••••••" />
          <div className="bg-primary px-4 py-2 border rounded">
            <button type="submit">Login</button>
          </div>
          </form>



          <a href="#">Passwort vergessen?</a>

          <div className="divider">Oder weiter mit:</div>
          <div className="socials">
            <button>A</button>
            <button>G</button>
            <button></button>
          </div>
        </div>


        <p>Neu hier?</p>
        <a href="#">Registrieren</a>

      </div>
    </div>
   ); 
    
}
