# Herleitung der OpenAPI-YAML aus User Stories und Projektüberlegungen

## 1. Ausgangspunkt der API-Planung

Die OpenAPI-YAML wurde aus den zuvor formulierten User Stories, der Grundidee der Anwendung und den geplanten UI-Bereichen abgeleitet.

Die Grundidee der Plattform ist die Verbindung von realen Fitnessdaten aus Strava mit einem spielerischen Dungeons-&-Dragons-System. Reale Läufe sollen in Spielfortschritt übersetzt werden. Dadurch entstehen Fortschritt, Challenges, Kämpfe gegen Monster und im besten Fall eine langfristige Motivation zur Bewegung.

Aus dieser Idee ergaben sich mehrere zentrale Funktionsbereiche:

- Benutzerverwaltung und Authentifizierung
- Verknüpfung mit Strava
- Anzeigen und Auswerten von Aktivitäten
- Charaktererstellung und Charakterverwaltung
- DnD-Elemente wie Klassen, Rassen und Monster
- Storyline mit Kämpfen und Challenges
- Weekly Challenges und Fortschrittssystem

---

## 2. Ableitung der Ressourcen aus den User Stories

Aus den User Stories wurden zunächst die wichtigsten fachlichen Objekte der Anwendung bestimmt. Diese Objekte bilden später die Grundlage für die API-Ressourcen.

| User Story / Überlegung | Abgeleitete Ressource |
|---|---|
| Als Benutzer möchte ich einen Account erstellen und mich einloggen können | User, LoginRequest |
| Als Benutzer möchte ich meinen Strava-Account verknüpfen können | Strava Connect |
| Als Benutzer möchte ich meine bisherigen Aktivitäten von Strava sehen können | Activity |
| Als Benutzer möchte ich mindestens einen Charakter erstellen können | Character |
| Als Benutzer möchte ich eine Rasse und Klasse auswählen können | Race, Class |
| Als Benutzer möchte ich mit Strava-Aktivitäten DnD-Mobs bekämpfen | Battle, Monster, Challenge |
| Als Benutzer möchte ich Weekly Challenges erfüllen können | Challenge |
| Als Benutzer möchte ich sehen, was als Nächstes kommt und was ich bereits geschafft habe | Storyline, Battle |
| Als Benutzer möchte ich Anfänger/Profi angeben oder einschätzen lassen | athlete_level im User |


---

## 3. Ableitung der API-Endpunkte

Nach der Bestimmung der Ressourcen wurden passende REST-Endpunkte definiert. Dabei wurde darauf geachtet, dass die Endpunkte möglichst ressourcenorientiert aufgebaut sind.

## Benutzer und Authentifizierung

Aus der User Story

> Als Benutzer möchte ich einen Account auf der Plattform erstellen und mich einloggen können

wurden zunächst die Ressourcen für Benutzerverwaltung und Authentifizierung abgeleitet.

Da im Projekt Google OAuth verwendet wird, erfolgt die Registrierung und Anmeldung nicht über klassische Benutzername-Passwort-Kombinationen, sondern über die Authentifizierung bei Google. Dadurch muss der Benutzer kein separates Passwort für die Plattform verwalten.

Folgende Endpunkte wurden hierfür definiert:

```yaml
POST /auth/login
GET /users
GET /users/{userId}
PATCH /users/{userId}
```

`POST /auth/login` verarbeitet die erfolgreiche OAuth-Authentifizierung und liefert dem Benutzer ein Zugriffstoken für die weitere Nutzung der Plattform.

Da Benutzerkonten automatisch beim ersten erfolgreichen Google-Login angelegt beziehungsweise synchronisiert werden, ist keine separate Registrierungsfunktion erforderlich.

`GET /users/{userId}` ermöglicht das Abrufen der Benutzerdaten, während `PATCH /users/{userId}` zur Aktualisierung des Benutzerprofils verwendet wird.

Zusätzlich wurde das Attribut `athlete_level` in das User-Schema aufgenommen. Dieses basiert auf der User Story, dass Benutzer ihr sportliches Niveau selbst festlegen oder anhand ihrer Strava-Daten automatisch einschätzen lassen können. Das Attribut dient später unter anderem zur Anpassung von Challenges und Spielschwierigkeiten.


---

## Strava-Anbindung und Aktivitäten

Aus den User Stories

> Als Benutzer möchte ich meinen Strava-Account verknüpfen können  
> Als Benutzer möchte ich meine bisherigen Aktivitäten von Strava sehen können

wurden folgende Endpunkte abgeleitet:

yaml POST /strava_connect GET /activities 

POST /strava_connect liefert die URL zur Verbindung mit Strava.

GET /activities gibt die Aktivitäten zurück, die aus Strava gelesen werden.

Die Felder im Schema Activity orientieren sich an den für Challenges relevanten Strava-Daten:

- moving_time
- distance
- athlete_count
- start_date_local
- total_elevation_gain
- average_speed
- max_speed
- calories

Diese Daten können später genutzt werden, um Challenges zu prüfen, zum Beispiel „60 Minuten laufen“, „vor 6 Uhr starten“ oder „eine bestimmte Geschwindigkeit erreichen“.

---

## Charaktere, Klassen und Rassen

Aus den User Stories

> Als Benutzer möchte ich mindestens einen Charakter erstellen können  
> Default Charakter mit möglichen Anpassungen

wurden folgende Endpunkte abgeleitet:

yaml GET /races GET /classes POST /characters GET /characters GET /characters/{characterId} 

GET /races und GET /classes liefern die verfügbaren Auswahlmöglichkeiten für die Charaktererstellung.

POST /characters erstellt einen neuen Charakter.

GET /characters liefert alle Charaktere des eingeloggten Benutzers.

GET /characters/{characterId} liefert einen bestimmten Charakter, sofern dieser dem authentifizierten Benutzer gehört.

Das Schema Character enthält deshalb unter anderem:

- name
- race
- class
- roadmap_level
- image
- active

Das Feld roadmap_level bildet den Fortschritt des Charakters innerhalb der Spielwelt ab.

---

## Monster, Storyline und Kämpfe

Aus der User Story

> Als Benutzer möchte ich mit Aktivitäten, die auf Strava geloggt wurden, DnD-Mobs bekämpfen

wurden folgende Endpunkte abgeleitet:

yaml GET /monsters GET /monsters/{monsterId} GET /storyline GET /storyline/{battleId} POST /storyline/{battleId}/{challengeId} 

GET /monsters und GET /monsters/{monsterId} liefern Monsterdaten aus dem DnD-Kontext.

GET /storyline zeigt die Roadmap der Monsterkämpfe. Damit wird die User Story umgesetzt, dass der Benutzer sehen kann, was er bereits geschafft hat und was als Nächstes kommt.

GET /storyline/{battleId} liefert die Challenges zu einem konkreten Monsterkampf.

POST /storyline/{battleId}/{challengeId} markiert eine Challenge als abgeschlossen, sofern die Voraussetzungen erfüllt sind.

Ein Battle besteht deshalb aus:

- Beschreibung
- Monster
- mehreren Monster-Challenges
- Gesamtdistanz
- Fortschritt
- Status, ob der Kampf abgeschlossen ist

---

## Weekly Challenges

Aus der User Story

> Als Benutzer möchte ich Errungenschaften wie Weekly-Challenges erfüllen können

wurde folgender Endpunkt abgeleitet:

yaml GET /weekly_challenges 

Dieser Endpunkt liefert die aktuellen Wochenaufgaben. Diese können zum Beispiel auf Distanz, Zeit, Kalorien, Höhenmetern oder Geschwindigkeit basieren.

Das bereits vorhandene Schema Challenge wird dafür wiederverwendet, weil Weekly Challenges und Monster Challenges fachlich ähnlich aufgebaut sind.

---

## 4. Ableitung der Schemas

Die Schemas im Bereich components/schemas wurden aus den Daten abgeleitet, die Frontend, Backend und externe APIs benötigen.

Beispiele:

- User enthält Benutzerdaten und das sportliche Niveau
- Activity enthält relevante Strava-Aktivitätsdaten
- Character enthält Spielfigur, Klasse, Rasse und Fortschritt
- Monster enthält DnD-Monsterdaten
- Challenge enthält Aufgabenbeschreibung, Kategorie, Fortschritt und Abschlussstatus
- Battle verbindet Monster und Challenges zu einem Kampf
- ErrorResponse vereinheitlicht Fehlermeldungen

---

## 5. Fehlerfälle und externe APIs

Für die Strava-Anbindung wurden eigene Fehlerantworten definiert, beispielsweise wenn die Verbindung zur Strava API fehlschlägt, eine Zeitüberschreitung auftritt oder ein Benutzerkonto bereits mit Strava verknüpft ist.

```yaml

502 StravaApiError

504 StravaApiTimeout

409 StravaAlreadyConnected

422 StravaUserDataIncomplete

```

Für die DnD API wurden ebenfalls spezielle Fehlerfälle vorgesehen:

```yaml

502 DnDApiError

504 DnDApiTimeout

```

Allgemeine HTTP-Fehler:

```yaml

401 Unauthorized

403 Forbidden

404 Not Found

422 ValidationError

500 InternalServerError

```

Alle Fehlerantworten wurden im Bereich `components/responses` zentral abgelegt und können von mehreren Endpunkten wiederverwendet werden.

---

## 6. Zusammenfassung

Die OpenAPI-YAML wurde aus den User Stories und Projektüberlegungen abgeleitet. Zuerst wurden aus den Anforderungen die zentralen fachlichen Ressourcen bestimmt. Danach wurden passende REST-Endpunkte definiert. Anschließend wurden die benötigten Datenstrukturen als Schemas modelliert.

Die YAML bildet damit die wichtigsten Funktionen der Plattform ab:

- Registrierung und Login
- Strava-Verbindung
- Anzeige von Aktivitäten
- Charaktererstellung
- DnD-Klassen, Rassen und Monster
- Storyline mit Monsterkämpfen
- Challenges und Weekly Challenges
- Fortschritt durch reale Fitnessdaten