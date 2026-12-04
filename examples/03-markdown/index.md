# Agent Hub Zielbild

Ein einziger Agent-Harness für alle Assistenten, aufgebaut wie Claude Code. Skills sind Prompt plus optionale Tools und werden bei Bedarf geladen. Sub-Agents sind gewöhnliche Tools. Tool-Calls laufen parallel und werden zusammengeführt. RAG ist ein Tool auf einer eigenen MariaDB. Das CMS bleibt die Quelle der Konfiguration.

**Stand:** 9. November 2026 · **Basis:** Ist-Analyse `Agent Hub Architektur` · **Laufzeit:** Node.js / NestJS, LangChain.js v1 auf LangGraph.js

## Kernempfehlung

Den heutigen Graph mit festem Routing würde ich nicht weiterentwickeln. Er bildet genau die Struktur ab, die das Zielbild auflöst: Orchestrator → genau ein Agent → Formatter. Ich würde ein neues Modul `agent-runtime` neben `agent-hub` bauen, auf **LangChain.js v1 `createAgent`** mit eigener Middleware. Die wertvollen Teile von heute ziehen als Tool-Provider und Infrastruktur um: MCP-Proxy, Power-BI-Executor, Skill-Komposition, Checkpointer, Tracing und Skill-Generierung.

```ts
const agent = createAgent({
  model,
  tools,
  middleware: [skillCatalog(), skillLoader(), toolExecution()],
});
```

> **Kurzfassung:** Ein Harness, eine Tool-Schnittstelle, Skills on demand und lokales RAG. Was ein Assistent kann, entscheidet seine CMS-Konfiguration.

## Zielbild der Systemlandschaft

Ein Endpunkt pro Assistent, ein Harness und eine Tool-Registry. Der Harness besteht aus einem Middleware-Stack. Jede der Zielanforderungen ist darin ein eigenes, testbares Stück.

![Zielarchitektur des Agent-Harness](assets/landscape.drawio.svg)

### Die vier Grundentscheidungen

| Entscheidung | Warum |
|---|---|
| Ein Harness statt drei Wege | Agent Hub, Chatbots und Personas laufen über dieselbe Schleife. Was ein Assistent kann, entscheidet nur seine CMS-Konfiguration. |
| Alles ist ein Tool | MCP, Power BI, RAG-Suche, Sub-Agent und `load_skill` haben dieselbe Schnittstelle. Der Orchestrator ist ein Agent, dessen Tools Sub-Agents sind. |
| Skills on demand | Im Kontext steht nur ein Katalog der Skills. Den Skill-Text und die zugehörigen Tools holt sich das Modell über `load_skill`. |
| RAG lokal | Eigene Ingestion-Pipeline in Node, Speicherung in ki-vectordb (MariaDB 11.8) mit Vektor- und Volltextsuche. Die Azure Vector Stores fallen weg. |

## Die Schleife: 1 bis N Tool-Calls, dann zusammenführen

Das Modell darf pro Runde mehrere Tool-Calls anfordern. Der Harness führt sie mit begrenzter Parallelität aus und gibt die Ergebnisse gesammelt in die nächste Runde. Ob nacheinander oder gleichzeitig, entscheidet das Modell: Abhängige Schritte fordert es in getrennten Runden an, unabhängige in derselben. Ein Router-Graph wird damit überflüssig.

![Harness-Schleife mit parallelen Tool-Calls](assets/harness.drawio.svg)

::: columns
::: column
### Sub-Agent als Tool

`ai-tool · toolType=sub_agent → assistant`

Name und Beschreibung des Tools kommen vom Ziel-Assistenten. Das Eingabeschema ist `task` plus optional `context`.

Wie das Task-Tool in Claude Code: Der Sub-Agent bekommt nur den Auftrag, nicht den ganzen Verlauf. Zurück kommt das Endergebnis, dazu strukturierte Artefakte wie Tabellen. Trace-Events tragen eine `parentId`.

Grenzen: maximale Tiefe 2, Parallelität je Runde, Token- und Zeitbudget je Turn. Mandanten-Kontext wird durchgereicht, nicht kopiert.
:::
::: column
### Zusammenführen der Ergebnisse

`wrapToolCall-Middleware`

Pro Tool: Timeout, Retry, Kürzen großer Ergebnisse mit Hinweis an das Modell. Fehler gehen als Ergebnis zurück, nicht als Abbruch.

Tabellen und Abfragen gehen in den State und per SSE ans DataResultPanel. Das Modell bekommt nur eine kompakte Fassung. Damit fallen die heutigen Sonderwege `generatedSql` und `queryResults` weg.

`aid`, `rlsRoles` und der OBO-Token laufen über `contextSchema` statt über den State. So landen sie nie im Checkpoint.
:::
:::

## Skills on demand

Ein Skill besteht aus Katalog-Eintrag, Inhalt und Tools. Der Katalog-Eintrag ist immer im Kontext. Inhalt und Tools kommen erst nach `load_skill` dazu. Pro Zuweisung im CMS lässt sich festlegen, ob ein Skill immer geladen ist und wie ausführlich sein Katalog-Eintrag ist.

::: columns
::: column
### Kontext zu Beginn eines Turns

- `assistant.systemPrompt`: Persona, Leitplanken, Antwortformat
- **Skill-Katalog:** je Skill Name, Beschreibung, wann einsetzen. Optional Fähigkeiten und Kurzbeschreibungen der Tools.
- **Skills mit `loadMode=always`:** komplett eingebunden, wie heute
- **Tools:** `load_skill`, Sub-Agents und direkt zugewiesene Tools. Skill-Tools sind noch gesperrt.
:::
::: column
### Nach `load_skill("if-statistik")`

- **Tool-Ergebnis:** Skill-Prompt, Terminologie und Beispiele, gerendert vom heutigen `SkillCompositionService`. Er steht als Tool-Nachricht im Verlauf, der System-Prompt bleibt unverändert. So bleibt der Prompt-Cache gültig.
- **`state.activeSkills += if-statistik`:** Der SkillLoader gibt in `wrapModelCall` die Tools des Skills frei.
- **Bleibt für den Thread aktiv:** wird mitgecheckpointet. Bei langen Threads verdichtet die Summarization-Middleware den Verlauf.
:::
:::

Direktes Vorbild ist `createSkillsMiddleware` aus LangChains `deepagents`: Skill-Tools bleiben dort gesperrt, bis der Agent den Skill gelesen hat. Dort sind Skills allerdings `SKILL.md`-Dateien. Bei uns kommen sie aus dem CMS, deshalb würde ich die Middleware selbst schreiben und das Muster übernehmen.

## RAG in der eigenen MariaDB

Heute lädt das CMS Dateien per `openai.files.create` in Azure Vector Stores. Der Chat-Bot sucht dort mit `file_search`. Künftig startet derselbe Upload einen Ingestion-Job in der API. Gespeichert wird in **ki-vectordb**, die für die Schema-Suche schon als eigene MariaDB-11.8-Instanz entschieden ist. Die Originaldateien liegen bereits in der Strapi-Mediathek.

![Ingestion-Pipeline und Abfragepfad](assets/ingestion.drawio.svg)

| Tabelle in ki-vectordb | Inhalt | Hinweis |
|---|---|---|
| `kb_collection` | eine Wissensquelle (= CMS `vector-store`), Embedding-Modell, Chunking-Einstellungen | Organisation und Freigaben wie heute über das CMS |
| `kb_document` | Datei, Version, Content-Hash, Status, Fehlertext | unveränderte Datei = kein neuer Job |
| `kb_chunk` | Text, Seite, Überschriftenpfad, Metadaten (JSON), `VECTOR(n)`, `FULLTEXT` | Dimension hängt am Modell. Ein Modellwechsel bedeutet Neu-Indexierung je Collection. |

## CMS-Modell im Zielbild

Assistenten bleiben die Agent-Instanzen. Neu ist, dass ein Skill seine Tools selbst mitbringt und eine Zuweisung Eigenschaften hat. Weil eine n:m-Relation in Strapi keine Felder tragen kann, braucht es dafür einen Verbindungstyp, so wie heute schon `ai-agent-tool`.

| Content-Type | Rolle im Zielbild | Neue oder geänderte Felder |
|---|---|---|
| `assistant` | Agent-Instanz: Modell, Basis-Prompt, Grenzen. Kann selbst als Sub-Agent-Tool dienen. | `maxIterations`, `parallelToolCalls`, `skillCatalogDetail`, `toolDescription`. `assistantType` bleibt nur für Oberfläche und Rechte. |
| `llm-model` *(neu)* | Modell-Konfiguration, auf die Assistenten verweisen. | `provider`, `model`, `baseUrl`, `params`, Verweis auf Zugangsdaten |
| `assistant-skill` *(neu)* | Zuweisung Skill → Assistent | `loadMode` = always \| on_demand, `priority`, optionaler Zusatz-Prompt |
| `skill` | Prompt + Terminologie + Beispiele + Tools | `catalogDescription`, `capabilities`, neue Relation `toolAssignments` zu `skill-tool` |
| `skill-tool` *(neu)* | Tool, das ein Skill mitbringt, mit eigener Konfiguration | `aiTool`, `systemPrompt`, `configOverride` |
| `ai-agent-tool` | Tool direkt am Assistenten, ohne Skill | unverändert, z. B. für Sub-Agents am Orchestrator |
| `ai-tool` | Tool-Definition mit Typ und Konfiguration | neue `toolType`-Werte `rag_search` und `sub_agent` |
| `vector-store` | lokale Wissensquelle | Embedding-Modell, Chunking, Indexstatus |

## Welches Node-Framework trägt den Harness?

| Option | Dafür | Dagegen | Bewertung |
|---|---|---|---|
| **LangChain.js v1 `createAgent`** + eigene Middleware | Schleife, parallele Tool-Ausführung, Interrupts, Summarization und `contextSchema` sind fertig. `wrapModelCall` und `wrapToolCall` passen genau. | Modellanbindung über `@langchain/openai` statt eigenem Adapter. Reasoning-Summaries und Azure-Versionen müssen im Spike geprüft werden. | **Empfehlung** |
| **deepagents** (LangChain) | Kommt Claude Code am nächsten: Skills mit schrittweisem Laden, Sub-Agents über ein Task-Tool. | Skills sind dateibasiert. Die Versionen ändern sich noch schnell. | Vorbild |
| **Eigene Schleife auf LangGraph** | Volle Kontrolle, der Responses-Adapter bleibt unverändert. | Parallelität, Interrupts, Summarization und Sub-Agent-Semantik müssen selbst gebaut werden. | Rückfallebene |
| **Vercel AI SDK / Mastra** | Leichtgewichtig, das Frontend kennt das AI SDK schon. | Zweite Runtime neben LangGraph. MariaDB Vector wird nicht standardmäßig unterstützt. | nicht empfohlen |

## Was wir mitnehmen und was wegfällt

| Heute | Im Zielbild | |
|---|---|---|
| `McpProxyService`, `PowerBiRestExecutor` + Factory | Tool-Provider für `mcp_proxy` und `powerbi_rest`, als LangChain-Tools gekapselt | behalten |
| `ToolExecutor`, `CompositeToolExecutor` | Vertrag der Tool-Registry, Abbildung auf Tool-Definitionen | behalten |
| `SkillCompositionService` | rendert den Skill-Inhalt für `load_skill` und für `loadMode=always` | behalten |
| PowerBI-Skill-Generierung (CronJob) | schreibt Skills jetzt mit `skill-tool` und Katalog-Beschreibung | behalten |
| `MariaDBCheckpointer`, Konversationen, Turns | unverändert als Persistenz des Harness | behalten |
| `EmbeddingService` | Ingestion und Query-Embedding | behalten |
| `ResponsesLlmChatAdapter` | `ModelFactory` für mehrere Provider | umbauen |
| `AgentHubConfigService` | AgentSpec-Resolver mit Memo je Request | umbauen |
| `TraceEmitter`, SSE, OTel-Spans | Mapper von LangGraph-Streams auf den bestehenden SSE-Vertrag | umbauen |
| Graph mit Orchestrator, Dispatcher, Aggregator, Formatter | ersetzt durch Harness | ersetzen |
| Modul `chat-bot` mit `file_search` und Threads | Chatbots laufen über den Harness mit `rag_search` | ersetzen |
| CMS-Upload in Azure Vector Stores | Ingestion-Job in der API | ersetzen |

## Schritte von heute zum Zielbild

Der alte und der neue Weg laufen nebeneinander, gesteuert über den Assistenten im CMS. So lässt sich jeder Assistent einzeln umstellen und mit dem Evaluierungs-Set gegen den alten Weg vergleichen.

1. **Spike und Leitplanken:** Einen echten Skill-Agent (IF-Statistik) auf `createAgent` nachbauen. Responses API mit Reasoning, parallele Tool-Calls, MariaDB-Checkpointer und die Abbildung der Streams auf SSE prüfen. Ergebnis ist eine ADR zur Framework-Wahl.
2. **Harness-Kern neben agent-hub:** Modul `agent-runtime` mit AgentSpec, Tool-Providern für MCP und Power BI, ToolExecution-, TenantContext- und Tracing-Middleware, Endpunkt mit SSE.
3. **Sub-Agents als Tools:** `sub_agent`-Tooltyp, Chat-Agent = Assistent mit Sub-Agent-Tools auf seine bisherigen Skill-Agents. Danach den alten Graph entfernen.
4. **Lokales RAG:** Schema in ki-vectordb, Ingestion-Worker, `rag_search`-Tool, CMS-Hook. Alle Wissensquellen aus den Originaldateien neu einlesen.
5. **Skills on demand:** CMS-Schema, SkillCatalog- und SkillLoader-Middleware, `load_skill`. Erst für die großen generierten Power-BI-Skills einschalten.
6. **Chatbots und Personas umziehen:** Modul `chat-bot` auf den Harness umstellen, das Frontend auf einen SSE-Vertrag vereinheitlichen.

## Offene Entscheidungen

### Was sieht ein Sub-Agent vom Gespräch?

Vorschlag: nur Auftrag und vom Aufrufer gewählten Kontext, wie in Claude Code. Das hält Kontexte klein und Ergebnisse prüfbar. Die Alternative ist der volle Verlauf. Das ist bequemer, kostet aber mehr Token und vermischt die Rollen.

### Wo lebt ein geladener Skill?

Vorschlag: als Tool-Ergebnis im Verlauf und als Eintrag in `activeSkills`, bis zum Ende des Threads. Würde man ihn in den System-Prompt schreiben, wäre der Prompt-Cache bei jedem Laden ungültig.

### Mandantenfähigkeit und Filter in der Vektorsuche

Filtern nach Collection und Organisation zusammen mit dem HNSW-Index kann die Trefferquote senken, wenn wenige Zeilen passen. Im Spike messen. Alternative: eine Tabelle oder Partition je Collection.

### Lokales RAG löst den PII-Filter nicht

Die gefundenen Abschnitte gehen weiterhin an Azure OpenAI. Der PII-Inhaltsfilter auf dem Deployment greift dann beim Modell-Call statt bei `file_search`. Das muss mit dem Deployment geklärt werden.

### Wo läuft der Ingestion-Worker?

Vorschlag: gleiches API-Image, eigenes Deployment im Worker-Modus, Queue auf dem vorhandenen Redis. Dann bleibt Ingestion-Last von der Chat-Latenz getrennt.

### Wie provider-unabhängig soll der Harness sein?

Vorschlag: Middleware, Tools und State kennen nur das `BaseChatModel`-Interface. Eine `ModelFactory` baut das Modell aus der CMS-Konfiguration: Azure, Google, OpenRouter und lokale Modelle über `ChatOpenAI` mit eigener `baseURL`.

Was dafür gelten muss:

- Keine Provider-Funktionen im State oder in der Middleware.
- Token-Angaben kommen aus `usage_metadata`, nicht von einem OpenAI-Tokenizer.
- Ein Wechsel des Embedding-Modells heißt, alles neu einzulesen.
- Lokale und kleine Modelle beherrschen parallele Tool-Calls oft schlechter. Jeden Provider vor dem Einsatz messen.
- Mit dem Azure-Content-Filter fällt auch der PII-Schutz weg. Wer ihn braucht, setzt eine eigene Guardrail-Middleware ein.

### Budgets je Turn

Vorschlag als Default am Assistenten: Tiefe der Sub-Agents 2, bis zu 5 parallele Tool-Calls, 20 Runden, ein Token-Budget mit sauberem Abbruch und Hinweis an den Nutzer.

---

Aufbauend auf der Ist-Analyse von ki-chat-api, ki-chat-cms und ki-chat-frontend vom 9. November 2026 sowie KWR-02-03b (MariaDB 11.8 Vector). Framework-Angaben laut aktueller LangChain.js-Dokumentation. Die Eignung für die Azure Responses API ist noch nicht verifiziert, sie ist Teil von Schritt 1.
