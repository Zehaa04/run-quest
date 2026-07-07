# RunQuest – Quest & Run

Full-Stack Fitness-RPG auf Basis von Strava-Aktivitäten.
Backend: NestJS/TypeScript · Frontend: React/Vite · DB: PostgreSQL · Auth: Google OAuth 2.0 (PKCE) + JWT.

---

## Voraussetzungen
- Docker & Docker Compose
- Freie Ports: `3000` (API), `5173` (Frontend), `5432` (PostgreSQL)

<details>
<summary>Docker unter Ubuntu installieren (falls noch nicht vorhanden)</summary>

```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

sudo usermod -aG docker $USER
```

Danach neu einloggen, damit die Gruppenmitgliedschaft aktiv wird.
Quelle: [docs.docker.com/engine/install/ubuntu](https://docs.docker.com/engine/install/ubuntu/)

</details>

> **Kein eigenes Google-/Strava-Developer-Setup nötig.** Die beigelegten `.env`-Dateien enthalten
> bereits funktionierende OAuth-Client-ID/-Secret für Google und Strava; `localhost` ist bei
> unserer Strava-App als Callback-Domain und beim Google-Client als Origin bereits freigegeben.
> Ein **eigener** Google-Account (zum Einloggen) und ein **eigener** Strava-Account (zum Verbinden
> und Synchronisieren von Aktivitäten) werden trotzdem benötigt – wir liefern nur die
> App-Zugangsdaten, keine Benutzerkonten.

---

## Setup

Projektstruktur: `./server` (Backend), `./frontend` (Frontend), `docker-compose.yml` im Wurzelverzeichnis.

```bash
# 1. .env-Dateien aus den Vorlagen erzeugen (Credentials sind bereits ausgefüllt)
cp server/.env.example    server/.env
cp frontend/.env.example  frontend/.env

# 2. Starten (nutzt den Dev-Modus: Vite + Hot-Reload, NestJS start:dev)
docker compose up --build
```

Erreichbar nach dem Start:
- Frontend: <http://localhost:5173>
- API: <http://localhost:3000>

Stoppen: `docker compose down` · inkl. DB-Volume: `docker compose down -v`

> **Wichtig – Secrets:** Das Compose-File injiziert dem Backend nur DB-/Runtime-Werte.
> Google-, Strava- und JWT-Secrets werden aus **`server/.env`** geladen (per Volume-Mount +
> NestJS ConfigModule). Diese Datei muss also vorhanden sein, sonst schlägt Login/Sync fehl.
> Ebenso liefert **`frontend/.env`** die `VITE_GOOGLE_CLIENT_ID` – Compose reicht nur `VITE_API_URL` durch.

---

## Umgebungsvariablen

`NODE_ENV=development` beibehalten – nur dann legt TypeORM (`synchronize: true`) das DB-Schema
automatisch an. Der Testdaten-Endpoint `POST /activities/seed` ist ebenfalls nur im Dev-Modus aktiv.

**`server/.env`** (Auszug – Werte in der Vorlage bereits gesetzt)
```env
DB_HOST=localhost          # im Container von Compose auf "db" überschrieben
DB_PORT=5432
DB_USERNAME=my_user
DB_PASSWORD=my_password
DB_DATABASE=my_database
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
STRAVA_CLIENT_ID=...
STRAVA_CLIENT_SECRET=...
STRAVA_REDIRECT_URI=http://localhost:3000/integrations/callback
JWT_SECRET=...
JWT_REFRESH_SECRET=...
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

**`frontend/.env`**
```env
VITE_API_URL=http://localhost:3000
VITE_GOOGLE_CLIENT_ID=<dieselbe Client-ID wie GOOGLE_CLIENT_ID>
```

---

## Ablauf zum Ausprobieren
1. `docker compose up --build` → warten bis `db`, `backend`, `frontend` laufen.
2. Frontend öffnen → **Login with Google**.
3. Charakter erstellen (Rasse/Klasse aus der D&D-API).
4. **Profil → Strava verbinden** und autorisieren.
5. **Sync** auslösen → Aktivitäten laden, Battles/Challenges füllen sich.

> Ohne echte Strava-Läufe: im Dev-Modus `POST /activities/seed` für Testdaten des aktuellen Battles. Erster Aufruf des Endpunkts: Überwindet "distance_to_mob". Zweiter Aufruf: erstellt fake Aktivitäten zum erfüllen der Challenges
