
# PM Profi - Projektmanagement Plattform

Eine moderne Web-Applikation für professionelles Projektmanagement nach IPMA/PMI-Standards. Unterstützt durch Google Gemini KI für die Strukturplanung und Risikoanalyse.

## 🚀 Features

- **Projektwürdigkeitsanalyse**: Entscheidungshilfe zwischen Projekt und Routineaufgabe.
- **Projektauftrag (Charter)**: Definition von Scope, Zielen und Erfolgskriterien.
- **WBS (Strukturplan)**: Hierarchische Gliederung mit KI-Vorschlägen.
- **Change-Bedarfs-Analyse**: Einschätzung des organisatorischen Veränderungsbedarfs.
- **Arbeitspaketspezifikationen**: Detaillierte Planung inklusive Fortschrittstracking.
- **PDF-Export**: Generierung von professionellen Handbüchern und Einzelberichten.

## 🛠 Technologien

- **Frontend**: React 19, Tailwind CSS
- **Icons**: Lucide React
- **Charts**: Recharts
- **PDF**: jsPDF & autoTable
- **KI**: Google Generative AI (Gemini API)

## 📂 Projektstruktur

- `/components`: UI-Komponenten (Layout, Dashboard)
- `/services`: Logik für KI-Unterstützung und PDF-Export
- `App.tsx`: Zentrales State-Management und Routing
- `types.ts`: Typendefinitionen nach PM-Standard

## 📜 Git-Leitfaden & Workflow

Für eine saubere Versionskontrolle folgen wir dem **Feature-Branch-Modell**:

### 1. Branches
- `main`: Enthält den stabilen, produktivfähigen Code.
- `develop`: (Optional) Für die Integration von Features vor dem Release.
- `feature/*`: Für jede neue Funktionalität (z.B. `feature/risk-matrix`).
- `bugfix/*`: Für Fehlerbehebungen (z.B. `bugfix/pdf-layout`).

### 2. Commit-Konventionen
Wir nutzen **Conventional Commits**, um die Historie automatisch lesbar zu machen:
- `feat: ...` für neue Funktionen.
- `fix: ...` für Fehlerbehebungen.
- `docs: ...` für Dokumentationsänderungen.
- `style: ...` für CSS/Layout-Änderungen ohne Logikänderung.
- `refactor: ...` für Code-Optimierungen.

### 3. Workflow-Beispiel
```bash
# 1. Neuen Branch erstellen
git checkout -b feature/meine-neue-funktion

# 2. Änderungen committen
git add .
git commit -m "feat: fügt neue Funktion hinzu"

# 3. Änderungen pushen
git push origin feature/meine-neue-funktion

# 4. Pull Request erstellen und nach Review mergen
```

## 🔐 Sicherheit
Der API Key für die Gemini-Integration wird über Umgebungsvariablen (`process.env.API_KEY`) verwaltet. Committe niemals deine `.env` Datei oder private Keys direkt in das Repository!

---
*Erstellt für professionelle Projektleiter nach IPMA Standard.*
