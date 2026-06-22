# Herleitung der OpenAPI-YAML aus User Stories und Projektüberlegungen

## 1. Ausgangspunkt der API-Planung

Die OpenAPI-YAML wurde aus den zuvor formulierten User Stories, der Grundidee der Anwendung und den geplanten UI-Bereichen abgeleitet.

Die Grundidee der Plattform ist die Verbindung von realen Fitnessdaten aus Strava mit einem spielerischen Dungeons-&-Dragons-System. Reale Läufe sollen in Spielfortschritt übersetzt werden. Dadurch entstehen Fortschritt, Challenges, Kämpfe gegen Monster und im besten Fall eine langfristige Motivation zur Bewegung.

Aus dieser Idee ergaben sich mehrere zentrale Funktionsbereiche:

- Benutzerverwaltung und Authentifizierung via Google OAuth 2.0
- Verknüpfung mit Strava
- Anzeigen und Auswerten von Aktivitäten
- Charaktererstellung und Charakterverwaltung
- DnD-Elemente wie Klassen, Rassen und Monster
- Roadmap mit Battles und Challenges
- Fortschritts- und Levelsystem

Die API folgt dem Richardson Maturity Model (RMM) Level 3: individuelle Ressourcen mit eigenen URLs (Level 1), korrekter Einsatz von HTTP-Methoden und Statuscodes (Level 2) sowie HATEOAS via HAL (Hypertext Application Language) mit `_links` und `_embedded` in allen Antworten (Level 3).

---

## 2. Ableitung der Ressourcen aus den User Stories

Aus den User Stories wurden zunächst die wichtigsten fachlichen Objekte der Anwendung bestimmt. Diese Objekte bilden später die Grundlage für die API-Ressourcen.

| User Story / Überlegung | Abgeleitete Ressource |
|---|---|
| Als Benutzer möchte ich mich über Google einloggen können | User, LoginResource |
| Als Benutzer möchte ich meinen Strava-Account verknüpfen können | Strava Authorization, Strava Synchronization |
| Als Benutzer möchte ich meine bisherigen Aktivitäten von Strava sehen können | Activity |
| Als Benutzer möchte ich mindestens einen Charakter erstellen können | Character |
| Als Benutzer möchte ich eine Rasse und Klasse auswählen können | Race, Class |
| Als Benutzer möchte ich mit Strava-Aktivitäten DnD-Mobs bekämpfen | Battle, Monster, Challenge |
| Als Benutzer möchte ich sehen, was als Nächstes kommt und was ich bereits geschafft habe | Roadmap, Battle |
| Als Benutzer möchte ich Anfänger/Profi angeben oder einschätzen lassen | athlete_level im User |

---

## 3. Ableitung der API-Endpunkte

Nach der Bestimmung der Ressourcen wurden passende REST-Endpunkte definiert. Dabei wurde darauf geachtet, dass die Endpunkte ressourcenorientiert aufgebaut sind und keine Verben in URLs enthalten. Komplexe Operationen, die sich nicht auf einfache CRUD-Operationen abbilden lassen, wurden als Controller-Ressourcen modelliert (POST auf ein Substantiv).

### Root

```
GET /
```

Der Einstiegspunkt der API gibt eine HAL-Ressource mit Links zu allen Hauptbereichen zurück und ermöglicht so die vollständige Discovery der API ohne Vorabkenntnisse der Endpunkte.

---

### Benutzer und Authentifizierung

Aus der User Story

> Als Benutzer möchte ich mich über Google einloggen können

wurden die Ressourcen für Authentifizierung und Benutzerverwaltung abgeleitet.

Da im Projekt Google OAuth 2.0 mit PKCE-Flow verwendet wird, erfolgt die Anmeldung nicht über klassische Benutzername-Passwort-Kombinationen. Der Authorization Code wird vom Client an das Backend übermittelt, das ihn gegen Tokens austauscht.

Folgende Endpunkte wurden hierfür definiert:

```
POST /auth/google/token
POST /auth/refresh
POST /auth/logout
GET  /users/me
DELETE /users/me
```

`POST /auth/google/token` verarbeitet den Google Authorization Code (inkl. PKCE Code Verifier) und liefert Access- und Refresh-Token sowie eine HAL-Ressource mit Links zu den nächsten möglichen Aktionen.

`POST /auth/refresh` erneuert das Access-Token anhand eines gültigen Refresh-Tokens. Da Benutzerkonten automatisch beim ersten Login angelegt werden, ist keine separate Registrierung erforderlich.

`GET /users/me` liefert das eigene Benutzerprofil. Der Endpunkt verwendet `/me` statt `/{id}`, da ein Benutzer ausschließlich auf das eigene Profil zugreifen kann – die ID ergibt sich aus dem JWT-Token.

`DELETE /users/me` löscht den eigenen Account dauerhaft.

Das Attribut `athlete_level` im User-Schema basiert auf der User Story, dass Benutzer ihr sportliches Niveau anhand ihrer Strava-Daten einschätzen lassen können. Es dient zur Anpassung von Challenges und Spielschwierigkeiten.

---

### Strava-Anbindung und Aktivitäten

Aus den User Stories

> Als Benutzer möchte ich meinen Strava-Account verknüpfen können
> Als Benutzer möchte ich meine bisherigen Aktivitäten von Strava sehen können

wurden folgende Endpunkte abgeleitet:

```
GET    /integrations/strava/authorization
GET    /integrations/strava/callback
POST   /integrations/strava/synchronizations
GET    /integrations/strava/status
DELETE /integrations/strava
GET    /activities
GET    /activities/{id}
```

`GET /integrations/strava/authorization` liefert die Autorisierungs-URL für den OAuth-Flow mit Strava. Der Endpunkt ist bewusst als Substantiv (`authorization` statt `authorize`) formuliert, da er eine Ressource (die URL) zurückgibt.

`GET /integrations/strava/callback` wird von Strava nach erfolgreicher Autorisierung aufgerufen und ist nicht für den direkten Client-Aufruf vorgesehen.

`POST /integrations/strava/synchronizations` ist eine Controller-Ressource, die einen asynchronen Sync-Job startet. POST ist bewusst gewählt, da die Operation nicht idempotent ist. Der Endpunkt gibt `202 Accepted` zurück, da der Sync im Hintergrund läuft.

`DELETE /integrations/strava` trennt die Strava-Verbindung.

`GET /activities` liefert die synchronisierten Aktivitäten paginiert zurück. Die Felder im Schema `Activity` orientieren sich an den für Challenges relevanten Strava-Daten: `moving_time`, `distance`, `total_elevation_gain`, `average_speed`, `max_speed`, `average_cadence`, `average_heartrate`.

---

### Charaktere, Klassen und Rassen

Aus den User Stories

> Als Benutzer möchte ich mindestens einen Charakter erstellen können
> Als Benutzer möchte ich eine Rasse und Klasse auswählen können

wurden folgende Endpunkte abgeleitet:

```
GET    /races
GET    /classes
GET    /characters
POST   /characters
GET    /characters/{id}
PATCH  /characters/{id}
DELETE /characters/{id}
```

`GET /races` und `GET /classes` liefern die verfügbaren Auswahlmöglichkeiten für die Charaktererstellung aus der D&D-API. Beide Endpunkte sind öffentlich und werden mit `Cache-Control: public, max-age=86400` für 24 Stunden gecacht, da sich die Daten nicht ändern.

`POST /characters` erstellt einen neuen Charakter und gibt `201 Created` mit `Location`-Header zurück.

`PATCH /characters/{id}` aktualisiert einen Charakter. Wird `active: true` übergeben, wird dieser Charakter aktiviert und alle anderen des Benutzers deaktiviert – eine bewusste Designentscheidung, da immer genau ein Charakter aktiv sein muss.

Das HAL-Feld `_links.activate` ist ein konditionaler Link: er erscheint nur, wenn der Charakter inaktiv ist, und zeigt dem Client direkt welche Aktion möglich ist (HATEOAS Level 3).

Das Schema `Character` enthält `name`, `race`, `class`, `sex`, `image`, `active` und `roadmap_level`. `roadmap_level` bildet den Fortschritt des Charakters innerhalb der Spielwelt ab.

---

### Monster

Aus der User Story

> Als Benutzer möchte ich mit Aktivitäten DnD-Mobs bekämpfen

wurden folgende Endpunkte für Monsterdaten abgeleitet:

```
GET /monsters
GET /monsters/{monsterId}
```

Beide Endpunkte sind öffentlich und werden mit `Cache-Control: public, max-age=86400` gecacht. Da die Daten aus der externen D&D-API stammen, wird `503 Service Unavailable` als möglicher Fehlerfall dokumentiert.

---

### Roadmap, Battles und Challenges

Aus den User Stories

> Als Benutzer möchte ich mit Aktivitäten DnD-Mobs bekämpfen
> Als Benutzer möchte ich sehen, was als Nächstes kommt und was ich bereits geschafft habe

wurden die zentralen Spielmechanik-Endpunkte abgeleitet:

```
GET  /roadmaps/{id}
GET  /battles/{id}
GET  /battles/{id}/challenges
POST /battles/{id}/finish
GET  /challenges/{id}
GET  /challenges/{id}/status
POST /challenges/{id}/finish
```

`GET /roadmaps/{id}` liefert die vollständige Roadmap eines Charakters inklusive aller Battles und Challenges – entspricht der User Story „was habe ich geschafft, was kommt als Nächstes".

`GET /battles/{id}/challenges` ist eine Sub-Ressource des Battles und liefert die zugehörigen Challenges als HAL-Collection mit `_embedded.challenges`.

`POST /battles/{id}/finish` und `POST /challenges/{id}/finish` sind **Controller-Ressourcen**: Sie kapseln komplexe Operationen (Prüfung von Abschlussbedingungen, Vergabe von Fortschritt, Erstellung des nächsten Battles), die sich nicht auf einfache CRUD-Operationen abbilden lassen. POST ist bewusst gewählt, da die Operationen nicht idempotent sind. Beide geben `200 OK` zurück, da keine neue Ressource erstellt wird.

`GET /challenges/{id}/status` prüft, ob der Benutzer eine passende Strava-Aktivität für die Challenge hat. Der konditionaler `_links.finish`-Link erscheint nur wenn `canFinish: true` – ein zentrales HATEOAS-Beispiel.

Ein Battle besteht aus: Beschreibung, Monster-Referenz, Challenges, Gesamtdistanz, aktuellem Fortschritt und Abschlussstatus. Der `_links.finish`-Link am Battle erscheint ebenfalls konditional – nur wenn alle Abschlussbedingungen erfüllt sind.

---

## 4. Ableitung der Schemas

Die Schemas wurden aus den Daten abgeleitet, die Frontend, Backend und externe APIs benötigen. Alle Ressourcen-Schemas enthalten ein `_links`-Objekt mit HAL-konformen Links gemäß RMM Level 3. Collections enthalten zusätzlich `_embedded` mit den enthaltenen Ressourcen.

| Schema | Zweck |
|---|---|
| `LoginResource` | Access-Token, Refresh-Token, User-Daten und HAL-Links zu Folgeaktionen |
| `User` | Benutzerdaten inkl. `athlete_level` |
| `Character` / `CharacterCollection` | Spielfigur mit HAL-Links inkl. konditionaler Links |
| `Activity` / `ActivityCollection` | Strava-Aktivitätsdaten paginiert |
| `Battle` / `BattleResource` | Kampfdaten mit konditionalen Links |
| `Challenge` / `ChallengeResource` | Aufgabe mit Status und konditionalen Links |
| `ChallengeStatusResource` | Prüfergebnis ob Challenge abschließbar ist |
| `RoadmapResource` | Vollständige Roadmap eines Charakters |
| `MonsterCollection` / `MonsterResource` | D&D-Monsterdaten |
| `RaceCollection` / `ClassCollection` | D&D-Rassen und -Klassen als HAL-Collections |
| `StravaAuthorizationResource` | Autorisierungs-URL mit HAL-Links |
| `StravaStatusResource` | Verbindungsstatus mit konditionalen Links |
| `ProblemDetails` | Einheitliches Fehlerformat nach RFC 9457 |
| `HalLink` | Wiederverwendbares HAL-Link-Schema |

---

## 5. Fehlerfälle und externe APIs

Alle Fehlerantworten folgen **RFC 9457** (`application/problem+json`) mit den Pflichtfeldern `title` und `status` sowie den optionalen Feldern `detail` und `instance`. Sie sind zentral unter `components/responses` abgelegt und werden per `$ref` wiederverwendet.

Für externe APIs (Strava, D&D API) wird `503 Service Unavailable` zurückgegeben wenn der externe Dienst nicht erreichbar ist. Für Strava-spezifische Fehler (fehlende Verbindung beim Sync-Versuch) wird `424 Failed Dependency` verwendet.

Bei user-owned Ressourcen (Characters, Battles, Challenges, Roadmaps, Activities) wird bewusst `404 Not Found` statt `403 Forbidden` zurückgegeben, wenn ein Benutzer auf eine fremde Ressource zugreift. Dies verhindert Information Leakage – der Client erfährt nicht, ob eine Ressource existiert, auf die er keinen Zugriff hat.

Übersicht der verwendeten Statuscodes:

| Code | Bedeutung | Verwendung |
|---|---|---|
| 200 | OK | Erfolgreiche GET, PATCH, POST (Controller-Ressourcen) |
| 201 | Created | POST /characters, POST /auth/refresh |
| 202 | Accepted | POST /integrations/strava/synchronizations (async) |
| 204 | No Content | DELETE-Operationen, POST /auth/logout |
| 302 | Found | Strava OAuth-Callback Redirect |
| 400 | Bad Request | Validierungsfehler (ValidationPipe), ungültige Query-Parameter |
| 401 | Unauthorized | Fehlende oder ungültige Authentifizierung |
| 403 | Forbidden | DevOnly-Endpunkte in Produktionsumgebung |
| 404 | Not Found | Ressource nicht gefunden oder kein Zugriff (Information Leakage Prevention) |
| 409 | Conflict | Ressource bereits in finalem Zustand (Battle/Challenge bereits abgeschlossen) |
| 424 | Failed Dependency | Strava-Sync ohne aktive Verbindung |
| 500 | Internal Server Error | Unerwartete Serverfehler |
| 503 | Service Unavailable | Externe API (Strava, D&D) nicht erreichbar |

---

## 6. Zusammenfassung

Die OpenAPI-YAML wurde aus den User Stories und Projektüberlegungen abgeleitet. Zuerst wurden die zentralen fachlichen Ressourcen bestimmt, dann passende REST-Endpunkte definiert und anschließend die benötigten Datenstrukturen als Schemas modelliert.

Die API implementiert RMM Level 3: alle Ressourcen haben eigene URLs, HTTP-Methoden und Statuscodes werden korrekt eingesetzt, und alle Antworten enthalten HAL-konforme `_links` mit konditionalen Links zur Laufzeitsteuerung des Clients. Collections verwenden `_embedded` gemäß HAL-Spezifikation. Öffentliche, statische Ressourcen (Monsters, Races, Classes) werden mit zeitbasiertem HTTP-Caching (`Cache-Control: public, max-age=86400`) ausgeliefert.