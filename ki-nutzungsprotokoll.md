# KI-Nutzungsprotokoll zur Studienarbeit

## Angaben zur Arbeit

- Gruppenname:
- Titel der Studienarbeit:
- KI genutzt: ja / nein
- Verwendete KI-Werkzeuge:

Wenn keine KI genutzt wurde, reicht hier die Angabe "nein". In diesem Fall müssen die folgenden Abschnitte nicht ausgefüllt werden.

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

| Datum      | Anwender der KI  | Werkzeug | Nutzung kurz beschrieben                                                                                                                                                                                 | Übernahme und Anpassung kurz beschrieben                                                                                                                                                                                                                                                                   |
| ---------- |------------------| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 12.05.2026 | Jan Schrutka     | Gemini   | Ziel: Implementierung eines sicheren Google OAuth2-Flows mit PKCE in NestJS. Input: Vorhandene User-Entities und Fragen zur Absicherung gegen Token-Injection sowie Fehlerbehebung bei Middleware-Typen. | Lieferung: Code für `JwtStrategy`, PKCE-Konfiguration in der `GoogleStrategy` und Session-Middleware. Prüfung: Die PKCE-Logik wurde auf Konformität mit OAuth 2.1 geprüft. Die Typisierungsfehler in der `main.ts` wurden manuell durch Anpassung der Import-Logik behoben. Einbau: `src/auth/`, `main.ts` |
| 15.05.2026 | Hannes Biewald   | DeepSeek   | Ziel: Integration der Strava-API in eine NestJS-Anwendung: OAuth2‑Login mit JWT‑Authentifizierung, Speicherung der Refresh‑Tokens in einer PostgreSQL‑Tabelle (refresh_tokens) und Abruf von Benutzeraktivitäten. | Lieferung: Controller, Services für Strava‑OAuth sowie die Anbindung an die bestehende RefreshTokenEntity und User‑Entity. Kritisch geprüft / angepasst: Übernahme der User‑ID aus dem JWT (nicht aus Strava), Verwendung des state‑Parameters zur Rückgabe der User‑ID, Behandlung von TypeScript‑Fehlern, Korrektur des Scope‑Strings, Erweiterung der RefreshTokenEntity um einen Default‑Wert für provider, Einbau einer Fallback‑Logik für fehlende E‑Mail. |
| 10.06.2026 | Noah Oelschlegel | ChatGPT | Ziel: Unterstützung bei der Erstellung der Projektdokumentation. Insbesondere bei der Strukturierung der Dokumentation, der Formulierung von Begründungen für Ressourcen und Endpunkte sowie zur Überprüfung der Vollständigkeit der Herleitung der OpenAPI-Spezifikation aus den User Stories. | Die von der KI vorgeschlagenen Texte wurden fachlich geprüft, gekürzt und an die tatsächliche Implementierung angepasst (z.B. Google OAuth statt Benutzername/Passwort). Die erstellte Dokumentation wurde zur Verifizierung und Abstimmung mit den Teammitgliedern in das GitLab-Repository hochgeladen und wird im weiteren Projektverlauf bei Bedarf nochmals überarbeitet und ergänzt. |
| 10.06.2026 | Jan Schrutka     | Claude (Sonnet 4.5) | Umstellung der Google-Authentifizierung von einem session-basierten OAuth-Flow auf einen stateless Authorization Code Flow mit PKCE gemäß RFC 9700 | Lieferung: KI lieferte einen Vorschlag für die Architektur des PKCE-Flows (code_verifier/code_challenge-Generierung im Frontend, Redirect zu Google, Rücktausch des Authorization Codes gegen ein Google id_token im Backend, lokale Validierung via google-auth-library und Ausstellung eines eigenen JWT). Ich habe geprüft, ob der Vorschlag mit der Vorgabe "stateless, aber PKCE" aus der Vorlesung vereinbar ist, und dabei festgestellt, dass die ursprünglich vorhandene express-session-Middleware sowie die passport-google-oauth20-Strategie dem widersprachen. Ich habe entschieden, die GoogleStrategy vollständig zu entfernen und stattdessen einen eigenen POST-Endpunkt /auth/google/token zu implementieren, der auf unsere bestehenden Entities (User, RefreshToken) und die bestehende JWT-Ausstellungslogik in auth.service.ts aufsetzt. Die vorgeschlagene DTO-Struktur (GoogleTokenDto mit code, code_verifier, redirect_uri) habe ich an unsere class-validator-Konventionen angepasst und in das bestehende Modul eingebunden. Den Flow habe ich anschließend manuell End-to-End getestet (Login-Redirect, Callback, Token-Tausch, /auth/profile mit Bearer-Token, /auth/refresh). |
| 10.06.2026 | Jan Schrutka     | Claude (Sonnet 4.5) | Implementierung eines zentralen, authentifizierten Fetch-Wrappers im Frontend zur einheitlichen Token-Verwaltung | Lieferung: KI lieferte einen Vorschlag für eine Datei utils/api.js mit den Funktionen apiFetch und apiFetchJson, die automatisch den access_token aus dem localStorage als Bearer-Token anhängen, bei einer 401-Antwort einmalig den /auth/refresh-Endpunkt aufrufen und den ursprünglichen Request mit neuem Token wiederholen, sowie bei endgültigem Fehlschlag die Tokens löschen und zu /login weiterleiten. Ich habe die Struktur gegen unsere bestehenden Endpunkte (/auth/refresh, Bearer-Schema) geprüft und den Umgang mit parallelen 401-Antworten (gemeinsames refreshPromise, um Mehrfach-Refreshes zu vermeiden) nachvollzogen und für sinnvoll befunden. Anschließend habe ich die Datei in utils/api.js abgelegt und in den bestehenden Seiten (z. B. Activities.jsx) die bisherigen fetch-Aufrufe mit hartkodiertem "Bearer mock-token" durch apiFetchJson ersetzt, um die zentrale Token-Logik konsistent zu nutzen. |
| 14.06.2026 | Immanuel Mauch | Codex / ChatGPT | Ziel: Unterstützung bei der Umsetzung und Gestaltung der User-Löschen-Funktion, insbesondere Button-Platzierung, UI-Formulierung und Abstimmung mit dem Backend-Endpunkt zur Account-Löschung. | Die Vorschläge wurden geprüft und an die bestehende Profilseite sowie die vorhandene Backend-Struktur angepasst. Übernommen wurden die Grundidee für den Delete-Button und die Einbindung in den bestehenden User-Controller/Service-Kontext; Sicherheits- und Zustandslogik wurden eigenständig kontrolliert. |
| 22.06.2026 | Jan Schrutka     | Claude Sonnet 4.6 | REST-Konformität \& RMM Level 1–3 Umsetzung des NestJS-Backends und React-Frontends | Lieferung: KI analysierte den bestehenden Code und lieferte strukturierte\, priorisierte Todo-Listen zur schrittweisen Erreichung von RMM Level 1–3. Die KI identifizierte Probleme wie Verben in URLs\, fehlende/falsche HTTP-Statuscodes\, inkonsistente Cache-Control-Header\, fehlende HAL-Wraps auf einzelnen Endpunkten sowie einen kritischen Link-Bug (complete statt finish in roadmaps.controller). Zu jedem Problem erklärte die KI den Hintergrund (z.B. Verweis auf RFC 9457\, RMM-Level-Definition\, HTTP-Standards) und gab Hinweise auf betroffene Stellen im Code. Die konkrete Umsetzung erfolgte eigenständig: DTOs wurden erweitert\, Guards und Interceptors angelegt\, Cache-Header angepasst\, Frontend-Komponenten auf _embedded und HATEOAS-Links umgestellt. Rückfragen zu spezifischen Umsetzungsfragen (z.B. ob 404 statt 403 REST-konform ist\, was no-cache vs. no-store bedeutet\, wann ETag vs. zeitbasiertes Caching sinnvoll ist) wurden mit Erklärungen beantwortet\, die finale Entscheidung lag jeweils beim Entwickler. |
| 16.06.2026 | Immanuel Mauch | Codex / ChatGPT | Ziel: Unterstützung beim Design und bei der Einbindung eines Logout-Buttons im Frontend. | Die vorgeschlagene Button-Struktur wurde an das bestehende Layout angepasst und in die vorhandene React-Struktur integriert. Die endgültige Platzierung, Benennung und Verknüpfung mit dem Logout-Verhalten wurden fachlich geprüft und manuell übernommen. |
| 19.06.2026 | Immanuel Mauch | Codex / ChatGPT | Ziel: Unterstützung bei der Strukturierung von HATEOAS/Hypermedia im Backend, insbesondere beim Einsatz von `halson`, dem zentralen `toResource`-Helper und der Vereinheitlichung von `_links` in Controller-Responses. | Die Vorschläge wurden an die bestehende NestJS-Controller-Struktur angepasst. Übernommen wurden die zentrale Hypermedia-Hilfsfunktion, die Typdeklaration für `halson` und die einheitliche Link-Struktur in mehreren Ressourcen; konkrete Links und Bedingungen wurden anhand der vorhandenen Endpunkte geprüft und angepasst. |
|            |                  |          |                                                                                                                                                                                                          |                                                                                                                                                                                                                                                                                                            |
|            |                  |          |                                                                                                                                                                                                          |                                                                                                                                                                                                                                                                                                            |

## Optionale ergänzende Hinweise

Hier können Sie bei Bedarf kurz ergänzen,
- wie Sie mit fehlerhaften KI-Antworten umgegangen sind,
- welche Vorschläge Sie bewusst verworfen haben,
- in welchen Fällen die KI nur als Sparringspartner diente.

**zu 12.05.2026**
- **Fehlerbehebung:** Bei der Einbindung der `express-session` Middleware gab es Typisierungs-Konflikte („This expression is not callable“). Der Vorschlag der KI musste durch einen manuellen Wechsel auf den Namespace-Import bzw. CommonJS-Require-Stil korrigiert werden, um die Lauffähigkeit unter TypeScript sicherzustellen.
- **Verworfene Vorschläge:** Ein initialer Vorschlag zum rein statischen JWT-Check wurde verworfen und stattdessen eine Datenbank-gestützte Validierung in der `JwtStrategy` implementiert, um eine höhere Datenkonsistenz für die nachfolgende Monster-Modul-Entwicklung zu gewährleisten.
- **Kritische Prüfung:** Die von der KI vorgeschlagenen Log-Level und der Umgang mit sensiblen Daten (Google `accessToken` in der Datenbank-Entity) wurden kritisch hinterfragt. Es wurde die Entscheidung getroffen, sensible Felder mittels Transformationen vor der API-Ausgabe zu schützen, um die Datensicherheit zu erhöhen.


## Eigenständigkeit und Verantwortung

Wir bestätigen, dass die KI-Nutzung in dieser Arbeit vollständig und nach bestem Wissen dokumentiert wurde.
Wir übernehmen die Verantwortung für die fachliche Richtigkeit, die Auswahl der übernommenen Inhalte und die gesamte abgegebene Arbeit.

- Datum:
- Gruppenname: