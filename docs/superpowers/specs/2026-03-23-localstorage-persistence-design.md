# Design: localStorage-Persistenz + Pomodoro Timer für CP Task Board

**Datum:** 2026-03-23
**Status:** In Review

## Kontext

Das Task Board ist eine selbständige HTML-Datei mit in JavaScript hardcoded Tasks. Zwei Verbesserungen:
1. **Persistenz:** Änderungen im Browser gehen beim Reload verloren — localStorage soll das beheben.
2. **Pomodoro:** Ein floating Widget für Fokus/Pause-Zyklen direkt im Task Board.

## Datei

**`taskboard.html`** — die einzige Datei, die geändert wird.

---

## Feature 1: localStorage-Persistenz

### Hilfsfunktion `saveTasks()` (neu, nach den Konstanten ~Zeile 808)

```js
function saveTasks() {
  try {
    localStorage.setItem('cp-tasks', JSON.stringify({ tasks, nextId }));
  } catch(e) {
    showToast('⚠️ Speichern fehlgeschlagen (Speicher voll?)');
  }
}
```

### Seiten-Load — localStorage lesen (direkt nach der `tasks`-Array-Definition, ~Zeile 792)

```js
(function() {
  const saved = localStorage.getItem('cp-tasks');
  if (saved) {
    try {
      const d = JSON.parse(saved);
      if (Array.isArray(d.tasks)) tasks = d.tasks;
      nextId = d.nextId || Math.max(0, ...tasks.map(t => +t.id || 0)) + 1;
    } catch(e) {}
  }
})();
```

### `saveTasks()` nach jeder Mutation

| Funktion / Stelle | Aktion | Hinweis |
|---|---|---|
| `saveDetail()` | nach `showToast(...)` | — |
| `saveTask()` | nach `renderTasks()` | — |
| Dropdown-Handler (Status "Erledigt"-Branch) | **innerhalb** des `setTimeout`-Callbacks, nach `renderTasks()` | Kritisch: muss im Callback stehen |
| Dropdown-Handler (Status else-Branch) | nach `renderTasks()` | — |
| Dropdown-Handler (Prio) | nach `renderTasks()` | — |
| Excel-Import | nach `alert(...)`, **innerhalb** des `reader.onload`-Callbacks | Nicht außerhalb des Callbacks platzieren |

#### "Erledigt"-Branch (Sonderfall)

```js
// KORREKT — saveTasks() innerhalb des Callbacks:
setTimeout(() => { task.status = val; renderTasks(); saveTasks(); }, 420);
```

---

## Feature 2: Floating Pomodoro Widget

### Positionierung

Unten rechts, fixed, über den Cards. Sidebar ist links (72px), rechts ist freier Raum.

### Zustände

```
idle → focus_running → focus_paused → break_running → break_paused → idle
                  ↘ (25min um) → break_running
                                         ↘ (5min um) → focus_running (Zähler +1)
```

### Logik

- Fokus: 25 Minuten (1500 Sekunden)
- Pause: 5 Minuten (300 Sekunden)
- Nach Ablauf Fokus → automatisch auf Pause-Modus wechseln (Timer stoppt, wartet auf manuellen Start)
- Nach Ablauf Pause → automatisch zurück auf Fokus-Modus (Timer stoppt, wartet auf manuellen Start)
- Zyklus-Zähler: zählt abgeschlossene Fokus-Blöcke (`🍅 N`)
- Timer-State wird **nicht** in localStorage gespeichert — beim Reload zurücksetzen ist gewollt

### HTML-Struktur (neu, am Ende von `<body>` einfügen)

```html
<div id="pomodoroWidget" class="pomodoro-widget">
  <div class="pom-mode" id="pomMode">Fokus</div>
  <div class="pom-timer" id="pomTimer">25:00</div>
  <div class="pom-controls">
    <button class="pom-btn pom-primary" id="pomStartBtn" onclick="pomToggle()">Start</button>
    <button class="pom-btn pom-secondary" onclick="pomReset()">Reset</button>
  </div>
  <div class="pom-count" id="pomCount">🍅 0</div>
</div>
```

### CSS (neu, in `<style>`)

```css
.pomodoro-widget {
  position: fixed; bottom: 32px; right: 32px;
  background: rgba(255,255,255,.82);
  backdrop-filter: blur(40px); -webkit-backdrop-filter: blur(40px);
  border: 1px solid rgba(255,255,255,.7);
  border-radius: 20px;
  box-shadow: 0 8px 32px -8px rgba(0,0,0,.1);
  padding: 20px 24px;
  min-width: 160px;
  text-align: center;
  z-index: 60;  /* above sidebar (50), below all overlays (200+) */
  font-family: 'Poppins', sans-serif;
}
.pom-mode {
  font-size: 11px; font-weight: 600;
  text-transform: uppercase; letter-spacing: .08em;
  color: #E8715A; margin-bottom: 6px;
}
.pom-timer {
  font-size: 32px; font-weight: 700;
  color: #1C1C1E; letter-spacing: -.01em;
  margin-bottom: 14px;
}
.pom-controls { display: flex; gap: 8px; justify-content: center; margin-bottom: 12px; }
.pom-btn {
  padding: 7px 16px; border-radius: 10px; border: none;
  font-size: 12px; font-weight: 600; font-family: 'Poppins', sans-serif;
  cursor: pointer; transition: transform .2s, box-shadow .2s;
}
.pom-btn:hover { transform: translateY(-2px); }
.pom-primary {
  background: #E8715A; color: #fff;
  box-shadow: 0 6px 20px -4px rgba(232,113,90,.45);
}
.pom-primary:hover { box-shadow: 0 12px 28px -6px rgba(232,113,90,.5); }
.pom-secondary {
  background: rgba(0,0,0,.06); color: #6B7280;
}
.pom-count { font-size: 13px; color: #9CA3AF; }

/* Pause-Modus: blaue Akzentfarbe */
.pomodoro-widget.break-mode .pom-mode { color: #3B82F6; }
.pomodoro-widget.break-mode .pom-primary {
  background: #3B82F6;
  box-shadow: 0 6px 20px -4px rgba(59,130,246,.4);
}
```

### JavaScript (neu, am Ende des `<script>`-Blocks)

```js
/* ═══════════════════════════════════════════════════════
   POMODORO TIMER
   ═══════════════════════════════════════════════════════ */
const POM = {
  FOCUS_SEC: 25 * 60,
  BREAK_SEC:  5 * 60,
  mode:      'focus',   // 'focus' | 'break'
  remaining: 25 * 60,
  running:   false,
  cycles:    0,
  _interval: null,
};

function pomRender() {
  const m = String(Math.floor(POM.remaining / 60)).padStart(2,'0');
  const s = String(POM.remaining % 60).padStart(2,'0');
  document.getElementById('pomTimer').textContent  = `${m}:${s}`;
  document.getElementById('pomMode').textContent   = POM.mode === 'focus' ? 'Fokus' : 'Pause';
  document.getElementById('pomStartBtn').textContent = POM.running ? 'Pause' : 'Start';
  document.getElementById('pomCount').textContent  = `🍅 ${POM.cycles}`;
  const w = document.getElementById('pomodoroWidget');
  w.classList.toggle('break-mode', POM.mode === 'break');
}

function pomToggle() {
  if (POM.running) {
    clearInterval(POM._interval);
    POM.running = false;
  } else {
    POM.running = true;
    POM._interval = setInterval(() => {
      POM.remaining--;
      if (POM.remaining <= 0) {
        clearInterval(POM._interval);
        POM._interval = null;
        POM.running = false;
        if (POM.mode === 'focus') {
          POM.cycles++;
          POM.mode = 'break';
          POM.remaining = POM.BREAK_SEC;
        } else {
          POM.mode = 'focus';
          POM.remaining = POM.FOCUS_SEC;
        }
        pomRender(); // render AFTER mode/remaining updated → shows new mode at full time
        return;
      }
      pomRender();
    }, 1000);
  }
  pomRender();
}

function pomReset() {
  // Resets the CURRENT segment only (focus → 25:00, break → 5:00).
  // Cycle counter and mode are preserved.
  clearInterval(POM._interval);
  POM._interval = null;
  POM.running   = false;
  POM.remaining = POM.mode === 'focus' ? POM.FOCUS_SEC : POM.BREAK_SEC;
  pomRender();
}

pomRender(); // Initialzustand rendern
```

---

## Datenfluss (gesamt)

```
Seite öffnen
  → localStorage['cp-tasks'] vorhanden? → ja: laden | nein: hardcoded Fallback
  → Pomodoro initialisieren (immer frisch, kein localStorage)

Aufgabe editieren / Status ändern / neue Aufgabe
  → tasks-Array im Speicher ändern → renderTasks() → saveTasks()

Pomodoro Start/Pause
  → setInterval zählt sekündlich runter
  → Bei 0: Modus wechseln, auf Start warten

Excel exportieren / importieren
  → wie bisher, nach Import: saveTasks()
```

---

## Verifikation

1. Aufgabe im Browser bearbeiten → Seite neu laden → Änderung ist noch da
2. Status "In Arbeit" / "Warten" ändern → Reload → Status bleibt
3. **Status auf "Erledigt" setzen → Animations-Timeout abwarten → Reload → Status bleibt**
4. Neue Aufgabe hinzufügen → Reload → Aufgabe bleibt
5. Excel exportieren → importieren → Daten korrekt
6. DevTools → Application → Local Storage → Key `cp-tasks` vorhanden und aktuell
7. Pomodoro: Start → läuft runter → bei 0 wechselt auf Pause-Modus (blauer Akzent), Zähler `🍅 1`
8. Pomodoro im Fokus-Modus: Reset → Timer zurück auf 25:00 (Modus und Zähler bleiben)
9. Pomodoro im Pause-Modus: Reset → Timer zurück auf 5:00 (nicht 25:00 — Reset resettet nur das aktuelle Segment)
9. Pomodoro: Seite neu laden → Timer zurück auf 25:00 (kein Reload-State)
