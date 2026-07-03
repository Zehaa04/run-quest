# KI-Nutzungsprotokoll zur Studienarbeit

## Angaben zur Arbeit

- Gruppenname: Gruppe 5
- Titel der Studienarbeit: "RunQuest"
- KI genutzt: ja
- Verwendete KI-Werkzeuge: verschiedene gängige LLMs, siehe unten

## Kurz-Erklärung

Dieses Protokoll wird als Markdown-Datei im Git-Repository der Gruppe geführt.
Wesentliche KI-Nutzungen werden hier kurz und zeitnah dokumentiert.
Die Nachvollziehbarkeit über Versionen ergibt sich aus der Git-Historie dieser Datei.

Für diese Studienarbeit wurden KI-Werkzeuge als Unterstützung verwendet.
Die wesentlichen Nutzungen sind unten dokumentiert.
Alle übernommenen Inhalte wurden fachlich geprüft, bei Bedarf angepasst und in die Arbeit eigenverantwortlich integriert.

## Übersicht der KI-Nutzung

Tragen Sie hier die wesentlichen Nutzungen ein.
Wenn ähnliche Nutzungen in engem Zusammenhang stehen, können Sie sie zusammenfassen.
Pflegen Sie das Protokoll möglichst zeitnah, damit die Git-Historie die Entwicklung nachvollziehbar macht. Nutzen Sie KI, um Ihren Promtverlauf entsprechnd dieser Vorlage festzuhalten.  

| Datum             | Anwender der KI  | Werkzeug | Nutzung kurz beschrieben                                                                                                                                                                                 | Übernahme und Anpassung kurz beschrieben                                                                                                                                                                                                                                                                   |
|-------------------|------------------| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 27.04.2026        | Emrah Zehic | ChatGPT | Unterstützung bei der Strukturierung des React-/Vite-Frontends, beim Routing mit React Router, bei der Tailwind-Konfiguration und beim Aufbau einer ersten Landing Page. | Die Vorschläge wurden mit der vorhandenen Projektstruktur abgeglichen. Routing, Styles und Komponenten wurden angepasst, unnötige Teile verworfen und anschließend lokal getestet. |
| 12.05.2026        | Jan Schrutka | Gemini | Ziel: Erster (session-basierter) Google-OAuth2-Login mit PKCE in NestJS. Input: Vorhandene User-Entities, Fragen zu Token-Injection und Middleware-Typen. | Übernahme: JwtStrategy und PKCE-Grundgerüst angepasst; bewusst DB-gestützte Validierung in der `JwtStrategy` statt reinem statischem Check gewählt; Typkonflikte in `main.ts` manuell behoben. Dieser session-basierte Ansatz wurde am 10.06. zugunsten eines stateless Flows eigenständig verworfen. Einbau: `src/auth/`, `main.ts` |
| 15.05.2026        | Hannes Biewald   | DeepSeek   | Ziel: Integration der Strava-API in eine NestJS-Anwendung: OAuth2-Login mit JWT-Authentifizierung, Speicherung der Refresh-Tokens in einer PostgreSQL-Tabelle (refresh_tokens) und Abruf von Benutzeraktivitäten. | Lieferung: Controller, Services für Strava-OAuth sowie die Anbindung an die bestehende RefreshTokenEntity und User-Entity. Kritisch geprüft / angepasst: Übernahme der User-ID aus dem JWT (nicht aus Strava), Verwendung des state-Parameters zur Rückgabe der User-ID, Behandlung von TypeScript-Fehlern, Korrektur des Scope-Strings, Erweiterung der RefreshTokenEntity um einen Default-Wert für provider, Einbau einer Fallback-Logik für fehlende E-Mail. |
| 26.05.2026        | Emrah Zehic | ChatGPT | Unterstützung beim Verständnis des Prism Mock Servers und bei der Anbindung der Charakter- und Monsterdaten an die aus OpenAPI erzeugten Mock-Endpunkte, einschließlich der dynamischen Charakterbilder. | Die Requests wurden mit der OpenAPI-Spezifikation abgeglichen und um benötigte Header sowie Lade- und Fehlerzustände ergänzt. Datenstruktur und Darstellung wurden anschließend im Frontend geprüft. |
| 07.06.2026        | Emrah Zehic | ChatGPT | Unterstützung bei der ersten Frontend-Integration von Google Sign-In, insbesondere beim OAuth-/PKCE-Ablauf, bei Umgebungsvariablen und beim Callback nach der Anmeldung. | Der vorgeschlagene Ablauf wurde an die bestehenden Routen und die Projektkonfiguration angepasst. Speicherung, Weiterleitung und Fehlerfälle wurden nachvollzogen und lokal getestet. |
| 10.06.2026        | Noah Oelschlegel | ChatGPT | Ziel: Unterstützung bei der Erstellung der Projektdokumentation. Insbesondere bei der Strukturierung der Dokumentation, der Formulierung von Begründungen für Ressourcen und Endpunkte sowie zur Überprüfung der Vollständigkeit der Herleitung der OpenAPI-Spezifikation aus den User Stories. | Die von der KI vorgeschlagenen Texte wurden fachlich geprüft, gekürzt und an die tatsächliche Implementierung angepasst (z.B. Google OAuth statt Benutzername/Passwort). Die erstellte Dokumentation wurde zur Verifizierung und Abstimmung mit den Teammitgliedern in das GitLab-Repository hochgeladen und wird im weiteren Projektverlauf bei Bedarf nochmals überarbeitet und ergänzt. |
| 10.06.2026        | Jan Schrutka | Claude (Sonnet 4.5) | Ziel: Umstellung des Google-Logins von session-basiert auf stateless Authorization Code Flow mit PKCE (RFC 9700). | KI lieferte einen Architekturvorschlag (verifier/challenge im Frontend, Code→id_token im Backend, Validierung via `google-auth-library`, eigenes JWT). Ich habe geprüft, dass er zur Vorgabe „stateless + PKCE" passt, und entschieden, `express-session` und die `passport-google-oauth20`-Strategie vollständig zu entfernen. Stattdessen eigenen `POST /auth/token` auf Basis bestehender Entities (User, RefreshToken) und JWT-Logik implementiert; `GoogleTokenDto` an unsere class-validator-Konventionen angepasst. Flow manuell E2E getestet (Login, Callback, Token-Tausch, geschützte Route mit Bearer, `/auth/refresh`). Einbau: `src/auth/` |
| 10.06.2026        | Jan Schrutka | Claude (Sonnet 4.5) | Ziel: Zentraler authentifizierter Fetch-Wrapper (`utils/api.js`) zur einheitlichen Token-Verwaltung im Frontend. | KI lieferte `apiFetch`/`apiFetchJson` (Bearer aus localStorage, einmaliger `/auth/refresh` bei 401 mit Retry, Logout+Redirect bei endgültigem Fehlschlag). Logik gegen unsere Endpunkte geprüft, gemeinsames `refreshPromise` gegen Mehrfach-Refreshes nachvollzogen und übernommen. Anschließend hartkodierte `"Bearer mock-token"`-Aufrufe (z.B. `Activities.jsx`) selbst durch `apiFetchJson` ersetzt. |
| 14.06.2026        | Immanuel Mauch | Codex / ChatGPT | Ziel: Unterstützung bei der Umsetzung und Gestaltung der User-Löschen-Funktion, insbesondere Button-Platzierung, UI-Formulierung und Abstimmung mit dem Backend-Endpunkt zur Account-Löschung. | Die Vorschläge wurden geprüft und an die bestehende Profilseite sowie die vorhandene Backend-Struktur angepasst. Übernommen wurden die Grundidee für den Delete-Button und die Einbindung in den bestehenden User-Controller/Service-Kontext; Sicherheits- und Zustandslogik wurden eigenständig kontrolliert. |
| 16.06.2026        | Immanuel Mauch | Codex / ChatGPT | Ziel: Unterstützung beim Design und bei der Einbindung eines Logout-Buttons im Frontend. | Die vorgeschlagene Button-Struktur wurde an das bestehende Layout angepasst und in die vorhandene React-Struktur integriert. Die endgültige Platzierung, Benennung und Verknüpfung mit dem Logout-Verhalten wurden fachlich geprüft und manuell übernommen. |
| 19.06.2026        | Immanuel Mauch | Codex / ChatGPT | Ziel: Unterstützung bei der Strukturierung von HATEOAS/Hypermedia im Backend, insbesondere beim Einsatz von `halson`, dem zentralen `toResource`-Helper und der Vereinheitlichung von `_links` in Controller-Responses. | Die Vorschläge wurden an die bestehende NestJS-Controller-Struktur angepasst. Übernommen wurden die zentrale Hypermedia-Hilfsfunktion, die Typdeklaration für `halson` und die einheitliche Link-Struktur in mehreren Ressourcen; konkrete Links und Bedingungen wurden anhand der vorhandenen Endpunkte geprüft und angepasst. |
| 22.06.–02.07.2026 | Jan Schrutka | Claude (Sonnet 4.6) | Ziel: REST-Konformität / RMM Level 1–3 im NestJS-Backend und React-Frontend. Über mehrere Tage iterativ in mehreren Review-Durchläufen geprüft. | KI analysierte den Code und lieferte priorisierte Todo-Listen samt Hintergründen (RFC 9457, RMM-Definitionen, HTTP-Standards). Identifiziert u.a.: Verben in URLs, Underscore- statt Hyphen-URLs (`weekly_challenges` → `weekly-challenges`), falsche Statuscodes, inkonsistente Cache-Control-Header, fehlende HAL-Wraps und `_embedded`-Strukturen, Link-Bug (`complete` statt `finish` in `roadmaps.controller`) sowie ungenutzter Dead Code (`history`-Endpoint). Umsetzung eigenständig: 404/403-Ownership-Pattern (fetch by ID → 404 → 403), 204 bei DELETE, HAL-`Content-Type` per Express-Middleware, globaler `ProblemExceptionFilter` (`application/problem+json`), ETag/304 auf öffentlichen D&D-Endpunkten, DTOs erweitert, Frontend auf `_embedded`/HATEOAS umgestellt. Konzeptfragen (404 vs. 403, no-cache vs. no-store, ETag vs. zeitbasiert) als Sparring geklärt, finale Entscheidungen selbst getroffen. |
| 26.06.–02.07.2026 | Emrah Zehic | ChatGPT | Unterstützung bei gezielten Frontend-Verbesserungen: Edit-Dialog für Distanz, Zeit und Höhenmeter auf der Activities-Seite sowie Aktualisierung der Landing Page auf den aktuellen Google-/Strava-Stand. | Die Änderungen wurden in die vorhandenen Komponenten und das Tailwind-Design integriert. Der Edit-Dialog wurde wegen des noch fehlenden Update-Endpunkts zunächst als Frontend-Zustand umgesetzt; Landing Page und Responsive Design wurden mit Lint, Build und Browseransichten geprüft. |

## Optionale ergänzende Hinweise

Hier können Sie bei Bedarf kurz ergänzen,
- wie Sie mit fehlerhaften KI-Antworten umgegangen sind,
- welche Vorschläge Sie bewusst verworfen haben,
- in welchen Fällen die KI nur als Sparringspartner diente.

**zu 12.05.2026**
- **Verworfene Vorschläge:** Ein Vorschlag zum rein statischen JWT-Check (nur Signaturprüfung) wurde verworfen zugunsten einer DB-gestützten Validierung in der `JwtStrategy`, damit gelöschte/geänderte Nutzer sofort greifen und das reale User-Objekt im Request verfügbar ist.
- **Hinweis:** Der ursprüngliche session-basierte Flow (inkl. manuell behobener `express-session`-Typkonflikte, „This expression is not callable") wurde am 10.06. vollständig durch einen stateless PKCE-Flow ersetzt.

## Eigenständigkeit und Verantwortung

Wir bestätigen, dass die KI-Nutzung in dieser Arbeit vollständig und nach bestem Wissen dokumentiert wurde.
Wir übernehmen die Verantwortung für die fachliche Richtigkeit, die Auswahl der übernommenen Inhalte und die gesamte abgegebene Arbeit.

- Datum:
- Gruppenname: