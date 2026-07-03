Beschreibung der benutzten Fremddienste

Überblick

Die Anwendung Quest & Run nutzt mehrere externe Dienste, um zentrale Funktionen bereitzustellen. Dabei werden externe Dienste nicht direkt vom Frontend angesprochen, sondern über das eigene Backend gekapselt. Das Backend übernimmt Authentifizierung, Datenverarbeitung, Caching und Fehlerbehandlung.

Verwendete Fremddienste:

* Google OAuth 2.0
* Strava API v3
* D&D 5e API

⸻

Google OAuth 2.0

Zweck

Google OAuth 2.0 wird für die Authentifizierung der Benutzer verwendet. Benutzer können sich über ihr Google-Konto bei der Plattform anmelden. Dadurch muss die Anwendung keine eigene Passwortverwaltung für Benutzer implementieren.

Nach erfolgreicher Anmeldung stellt das Backend eigene JWT-Tokens aus, die anschließend für geschützte API-Endpunkte verwendet werden.

Verwendung in der Anwendung

Der Login erfolgt über den Endpunkt:

POST /auth/google/token

Dabei wird ein Google Authorization Code gegen eigene Access- und Refresh-Tokens getauscht.

Geschützte Ressourcen wie Benutzerprofil, Charaktere, Aktivitäten, Battles und Challenges verwenden anschließend einen Bearer-Token im Authorization-Header.

Beispiele für geschützte Endpunkte:

GET /users/me
GET /characters
GET /activities
GET /roadmaps/{id}

Konfigurationsmöglichkeiten

Für Google OAuth müssen insbesondere folgende Werte konfiguriert werden:

* Google Client ID
* Redirect URI
* PKCE Code Verifier
* erlaubte Redirect-URLs in der Google Cloud Console

⸻

Strava API v3

Zweck

Die Strava API wird verwendet, um reale sportliche Aktivitäten der Benutzer in die Anwendung zu importieren. Diese Aktivitäten bilden die Grundlage für den spielerischen Fortschritt in Quest & Run.

Die Plattform nutzt Strava-Daten unter anderem für:

* Anzeige bisheriger Aktivitäten
* Fortschritt in Battles
* Abschluss von Challenges
* Einstufung des Fitnesslevels
* Berechnung des Charakterfortschritts

Verbindung mit Strava

Benutzer können ihren Strava-Account über die Plattform verbinden. Dafür stellt das Backend eine Autorisierungs-URL bereit:

GET /integrations/strava/authorization

Nach erfolgreicher Autorisierung ruft Strava den Callback-Endpunkt des Backends auf:

GET /integrations/strava/callback

Dabei werden die erhaltenen Tokens im Backend gespeichert. Die OAuth-Daten werden in der Datenbank über die Ressource OAuthAccount abgebildet.

Gespeicherte Informationen:

* provider
* provider_user_id
* access_token
* refresh_token
* expires_at

Synchronisation von Aktivitäten

Die Synchronisation der Strava-Aktivitäten wird über eine Controller-Ressource gestartet:

POST /integrations/strava/synchronizations

Da die Synchronisation im Hintergrund läuft, gibt der Endpunkt 202 Accepted zurück.

Der Status und die importierten Aktivitäten können anschließend über die eigenen API-Endpunkte geprüft werden:

GET /integrations/strava/status
GET /activities
GET /activities/{id}

Verwendete Aktivitätsdaten

Feld	Bedeutung	Einheit
distance	zurückgelegte Strecke	Meter
moving_time	Bewegungszeit	Sekunden
total_elevation_gain	Höhenmeter	Meter
athlete_count	Anzahl beteiligter Sportler	Anzahl
start_date_local	lokaler Startzeitpunkt	Datum/Zeit
average_speed	Durchschnittsgeschwindigkeit	m/s
max_speed	maximale Geschwindigkeit	m/s
average_cadence	Schrittfrequenz	Schritte/Minute ableitbar
average_heartrate	durchschnittliche Herzfrequenz	bpm
max_heartrate	maximale Herzfrequenz	bpm

Verwendung für Challenges

Die importierten Strava-Aktivitäten werden genutzt, um Challenges automatisch auswerten zu können.

Beispiele:

* Laufe mindestens 10 km
* Laufe mindestens 60 Minuten
* Steige mindestens 100 Höhenmeter auf
* Laufe mit einem Freund
* Starte vor 6 Uhr morgens
* Erreiche eine bestimmte Durchschnittsgeschwindigkeit
* Erreiche eine bestimmte maximale Geschwindigkeit
* Laufe mit einer bestimmten Schrittfrequenz

Einige Challenge-Werte können zusätzlich mit dem athlete_level des Benutzers verrechnet werden. Dadurch können Challenges an Anfänger oder fortgeschrittene Läufer angepasst werden.

Konfigurationsmöglichkeiten

Für die Strava-Integration müssen insbesondere folgende Werte konfiguriert werden:

* Strava Client ID
* Strava Client Secret
* Strava Redirect URI
* benötigte OAuth-Scopes
* Frontend-Weiterleitungs-URL nach erfolgreicher Verbindung
* Token-Ablaufzeit und Refresh-Token-Handling

⸻

D&D 5e API

Zweck

Die D&D 5e API wird verwendet, um Rollenspielinhalte für Quest & Run bereitzustellen. Dadurch müssen Klassen, Rassen und Monster nicht vollständig selbst gepflegt werden.

Die API liefert Inhalte für:

* Charaktererstellung
* Auswahl von Klassen
* Auswahl von Rassen
* Monster für Battles

Verwendete Ressourcen

Das Backend stellt eigene Endpunkte bereit, die Daten aus der D&D 5e API abrufen und im eigenen HAL-Format weitergeben.

Verwendete Endpunkte:

GET /classes
GET /races
GET /monsters
GET /monsters/{monsterId}

Diese Endpunkte sind öffentlich erreichbar und benötigen keine Benutzeranmeldung.

Verwendung in der Anwendung

Bei der Charaktererstellung kann ein Benutzer eine Klasse und eine Rasse auswählen. Diese Werte werden anschließend im eigenen Character gespeichert.

Beispiel:

{
  "name": "Arion",
  "sex": "male",
  "race": "elf",
  "class": "wizard"
}

Monster aus der D&D 5e API werden für Battles verwendet. Ein Battle enthält dazu eine monster_id, die auf den entsprechenden Monster-Index der D&D API verweist.

Caching

Die D&D-Ressourcen sind öffentlich und ändern sich selten. Deshalb werden sie im Backend zeitbasiert gecacht.

In der OpenAPI-Dokumentation ist dafür folgender Cache-Control-Header angegeben:

Cache-Control: public, max-age=86400

Das bedeutet, dass die Daten für 24 Stunden zwischengespeichert werden dürfen.

Gecachte Ressourcen:

* Monster
* Rassen
* Klassen

Fehlerbehandlung

Wenn die D&D 5e API nicht erreichbar ist, gibt das Backend einen Fehler im Problem-Details-Format zurück.

Beispiel:

503 Service Unavailable

Damit bleibt das Fehlerformat der eigenen API einheitlich.

⸻

Zusammenspiel der Fremddienste

Die Anwendung verbindet reale Sportdaten mit Rollenspielmechaniken.

Der Ablauf ist dabei:

1. Benutzer meldet sich über Google OAuth an.
2. Benutzer verbindet optional seinen Strava-Account.
3. Strava-Aktivitäten werden synchronisiert.
4. Die Aktivitäten werden in der Plattform gespeichert.
5. Der Benutzer erstellt einen Charakter mit D&D-Klasse und D&D-Rasse.
6. Über Aktivitäten werden Battles, Challenges und Fortschritte berechnet.
7. Monster aus der D&D 5e API dienen als Gegner im Spielverlauf.

Dadurch entsteht eine Gamification-Anwendung, bei der echte sportliche Leistungen direkten Einfluss auf den Fortschritt in einer RPG-Spielwelt haben.