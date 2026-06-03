# 📋 Task Manager API – Portfolio Projekt

Eine **Spring Boot REST API** zur Aufgabenverwaltung mit **KI-gestützten Prioritätsvorschlägen** via Ollama.

> Entwickelt als Portfolio-Projekt um Java/Spring Boot, REST APIs, Docker und LLM-Integration zu demonstrieren.

---

## 🛠️ Tech Stack

| Technologie | Verwendung |
|---|---|
| **Java 17** | Programmiersprache |
| **Spring Boot 3.2** | Web-Framework |
| **Spring Data JPA / Hibernate** | Datenbankzugriff (ORM) |
| **PostgreSQL** | Relationale Datenbank |
| **Ollama (llama3)** | Lokales LLM für KI-Vorschläge |
| **Docker / Docker Compose** | Containerisierung |
| **Maven** | Build-Tool |

---

## 🚀 Schnellstart

### Voraussetzungen
- Docker & Docker Compose installiert
- (Optional) Ollama für echte KI-Analyse: https://ollama.ai

### 1. Projekt starten

```bash
# Nur DB + App starten (KI-Fallback aktiv)
docker-compose up -d

# API ist erreichbar unter:
# http://localhost:8080/api/tasks
```

### 2. (Optional) Ollama für echte KI

```bash
# Ollama installieren und llama3 herunterladen
ollama pull llama3

# In application.properties:
# ai.enabled=true
```

---

## 📡 API Endpoints

### Tasks

| Method | URL | Beschreibung |
|---|---|---|
| `GET` | `/api/tasks` | Alle Tasks abrufen |
| `GET` | `/api/tasks/{id}` | Einzelne Task |
| `GET` | `/api/tasks/status/{status}` | Nach Status filtern |
| `POST` | `/api/tasks` | Neue Task erstellen (+ KI-Analyse) |
| `PUT` | `/api/tasks/{id}` | Task aktualisieren |
| `DELETE` | `/api/tasks/{id}` | Task löschen |
| `POST` | `/api/tasks/{id}/ai-analyze` | KI neu analysieren |

### Beispiel: Task erstellen

```bash
curl -X POST http://localhost:8080/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Kritischen Bug in Produktion fixen",
    "description": "NullPointerException beim Login tritt sporadisch auf",
    "priority": "HIGH"
  }'
```

**Response:**
```json
{
  "id": 1,
  "title": "Kritischen Bug in Produktion fixen",
  "description": "NullPointerException beim Login tritt sporadisch auf",
  "status": "OPEN",
  "priority": "HIGH",
  "aiSuggestion": "Empfohlene Priorität: CRITICAL – Produktionsfehler beim Login betreffen alle Nutzer direkt.",
  "createdAt": "2025-01-15T10:30:00"
}
```

---

## 🤖 KI-Integration

Die KI-Funktion analysiert Titel und Beschreibung einer Task und schlägt eine Priorität vor.

**Mit Ollama (lokal, kostenlos):**
- Nutzt `llama3` über die Ollama REST API
- Gleiche Architektur wie klassische LLM-Integrationen (Tool-Calling möglich)

**Fallback (ohne Ollama):**
- Keyword-basierte Analyse (bug, kritisch, urgent → HIGH/CRITICAL)
- App funktioniert auch ohne laufendes LLM

---

## 🏗️ Architektur

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Controller  │────▶│   Service   │────▶│ Repository  │
│  (REST API) │     │ (Business   │     │   (JPA /    │
│             │     │   Logic)    │     │ PostgreSQL) │
└─────────────┘     └──────┬──────┘     └─────────────┘
                           │
                    ┌──────▼──────┐
                    │  AiService  │
                    │  (Ollama /  │
                    │  Fallback)  │
                    └─────────────┘
```

---

## 🧪 Tests ausführen

```bash
# Unit + Integrationstests (H2 In-Memory DB, kein Docker nötig)
mvn test
```

---

## 📁 Projektstruktur

```
src/
├── main/java/com/portfolio/taskmanager/
│   ├── controller/        # REST Endpoints + Exception Handler
│   ├── service/           # Business Logic, KI-Service
│   ├── repository/        # JPA Repository (Datenbankzugriff)
│   ├── model/             # Task Entity
│   └── dto/               # Request/Response DTOs
└── test/                  # Integrationstests
```
