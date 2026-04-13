# localStorage-Persistenz + Pomodoro Timer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add localStorage persistence (edits survive page reload) and a floating Pomodoro timer widget to the standalone CP Task Board HTML file.

**Architecture:** All changes go into `taskboard.html` only — no new files, no build step. localStorage is the persistence layer: `saveTasks()` serializes the `tasks` array + `nextId` to `localStorage['cp-tasks']` on every mutation. The Pomodoro widget is a fixed-position glass card injected via HTML/CSS/JS in the same file.

**Tech Stack:** Vanilla JS, CSS, HTML — no frameworks, no bundler. File already uses SheetJS (xlsx) for Excel import/export.

**Spec:** `docs/superpowers/specs/2026-03-23-localstorage-persistence-design.md`

---

## Files

- **Modify only:** `taskboard.html`
  - Add `saveTasks()` helper (~line 808)
  - Add localStorage load IIFE (~line 792, after tasks array)
  - Call `saveTasks()` at 5 mutation points
  - Add Pomodoro CSS (inside `<style>`)
  - Add Pomodoro HTML widget (before `</body>`)
  - Add Pomodoro JS (before `</script>`)

> Note: `taskboard_backup.html` is the reference/backup — only edit `taskboard.html`.

---

## Task 1: Add `saveTasks()` helper + localStorage load on startup

**Files:**
- Modify: `taskboard.html` (~lines 792–808)

These two additions form the persistence foundation. Everything else builds on them.

- [ ] **Step 1.1: Locate the insertion point**

  In `taskboard.html`, find `let nextId = 40;` (~line 807). Both new blocks go **after** this line. Order matters: `saveTasks()` first (function declaration), then the IIFE (which references `nextId` — must come after the `let` declaration to avoid a Temporal Dead Zone crash).

- [ ] **Step 1.2: Add `saveTasks()` directly after `let nextId = 40;`**

  Insert immediately after `let nextId = 40;`:

  ```js
  /* ─── Persist: save tasks to localStorage ───────────── */
  function saveTasks() {
    try {
      localStorage.setItem('cp-tasks', JSON.stringify({ tasks, nextId }));
    } catch(e) {
      showToast('⚠️ Speichern fehlgeschlagen (Speicher voll?)');
    }
  }
  ```

  > `showToast` is defined later in the file — this is fine because `saveTasks` is only called at runtime, not at parse time.

- [ ] **Step 1.3: Add the localStorage load IIFE directly after `saveTasks()`**

  Insert immediately after the `saveTasks()` function you just added:

  ```js
  /* ─── Persist: load saved tasks on startup ──────────── */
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

  > The IIFE must come **after** `let nextId = 40;` — `let` declarations are not hoisted, so any reference to `nextId` before line 807 causes a ReferenceError (Temporal Dead Zone).

- [ ] **Step 1.4: Verify startup load works**

  Open `taskboard.html` in the browser. Open DevTools → Console. Run:
  ```js
  localStorage.setItem('cp-tasks', JSON.stringify({ tasks: [{id:999, bereich:'💰 Finanzen', aufgabe:'TEST-AUFGABE', details:'test', prioritaet:'Hoch', timing:'Diese Woche', status:'Offen', notizen:null}], nextId: 1000 }));
  ```
  Reload the page. The board should show one card: "TEST-AUFGABE".

  Clean up: `localStorage.removeItem('cp-tasks')`, reload → original tasks back.

- [ ] **Step 1.5: Commit**

  ```bash
  cd "/Users/constantinpechel/Desktop/CP Clauding/CP Task Board Dashboard Design"
  git add taskboard.html
  git commit -m "feat: add saveTasks() helper and localStorage load on startup"
  ```

---

## Task 2: Wire `saveTasks()` at all mutation points

**Files:**
- Modify: `taskboard.html` (~lines 1057–1206)

Five places mutate the `tasks` array. Each needs a `saveTasks()` call.

- [ ] **Step 2.1: `saveDetail()` — after `showToast()`**

  Find `saveDetail()` (~line 1131). It ends with:
  ```js
  renderFilterChips();
  renderTasks();
  showToast('✓ Gespeichert');
  ```
  Add `saveTasks();` immediately after `showToast(...)`:
  ```js
  renderFilterChips();
  renderTasks();
  showToast('✓ Gespeichert');
  saveTasks();
  ```

- [ ] **Step 2.2: `saveTask()` — after `renderTasks()`**

  Find `saveTask()` (~line 1191). It ends with:
  ```js
  closeModal();
  renderFilterChips();
  renderTasks();
  ```
  Add `saveTasks();` after `renderTasks()`:
  ```js
  closeModal();
  renderFilterChips();
  renderTasks();
  saveTasks();
  ```

- [ ] **Step 2.3: Dropdown handler — "Erledigt" animation branch**

  Find the dropdown handler (~line 1053):
  ```js
  if (val === "Erledigt" && task.status !== "Erledigt") {
    const card = document.getElementById(`card-${id}`);
    if (card) card.classList.add('completing');
    setTimeout(() => { task.status = val; renderTasks(); }, 420);
  }
  ```
  Change the `setTimeout` callback to include `saveTasks()` **inside** it:
  ```js
  setTimeout(() => { task.status = val; renderTasks(); saveTasks(); }, 420);
  ```
  **Important:** `saveTasks()` must be inside the callback — placing it outside would save the *old* status before the async update.

- [ ] **Step 2.4: Dropdown handler — status else-branch**

  Directly below, find:
  ```js
  } else {
    task.status = val;
    renderTasks();
  }
  ```
  Add `saveTasks()`:
  ```js
  } else {
    task.status = val;
    renderTasks();
    saveTasks();
  }
  ```

- [ ] **Step 2.5: Dropdown handler — priority branch**

  Find:
  ```js
  } else if (field === 'prio') {
    task.prioritaet = val;
    renderTasks();
  }
  ```
  Add `saveTasks()`:
  ```js
  } else if (field === 'prio') {
    task.prioritaet = val;
    renderTasks();
    saveTasks();
  }
  ```

- [ ] **Step 2.6: Excel import — inside `reader.onload` callback, after `alert(...)`**

  Find the Excel import handler (~line 1236). Inside `reader.onload`, the success block ends with:
  ```js
  renderTasks();
  alert(`✅ ${loaded.length} Aufgaben geladen!`);
  ```
  Add `saveTasks()` after `alert(...)`, still **inside** the `reader.onload` callback:
  ```js
  renderTasks();
  alert(`✅ ${loaded.length} Aufgaben geladen!`);
  saveTasks();
  ```

- [ ] **Step 2.7: End-to-end verification**

  1. Edit any task title in the detail panel → Save → Reload page → Title change persists
  2. Change any task status via the card dropdown → Reload → Status persists
  3. Change a task to "Erledigt" via dropdown → wait for animation → Reload → Status is "Erledigt"
  4. Change priority → Reload → Priority persists
  5. Add a new task via "+" button → Reload → Task persists
  6. DevTools → Application → Local Storage → `cp-tasks` key exists with correct JSON

- [ ] **Step 2.8: Commit**

  ```bash
  git add taskboard.html
  git commit -m "feat: persist all task mutations to localStorage"
  ```

---

## Task 3: Add Pomodoro widget CSS

**Files:**
- Modify: `taskboard.html` — `<style>` block (before `</style>`)

- [ ] **Step 3.1: Add CSS at the end of the `<style>` block**

  Find the closing `</style>` tag. Insert this block immediately before it:

  ```css
  /* ─── Pomodoro Widget ───────────────────────────────── */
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
    z-index: 60; /* above sidebar (50), below all overlays (200+) */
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
  .pom-controls {
    display: flex; gap: 8px; justify-content: center; margin-bottom: 12px;
  }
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
  .pomodoro-widget.break-mode .pom-mode { color: #3B82F6; }
  .pomodoro-widget.break-mode .pom-primary {
    background: #3B82F6;
    box-shadow: 0 6px 20px -4px rgba(59,130,246,.4);
  }
  ```

- [ ] **Step 3.2: Verify CSS loaded (no visual test needed yet)**

  Open browser DevTools → check no CSS parse errors in the Console.

- [ ] **Step 3.3: Commit**

  ```bash
  git add taskboard.html
  git commit -m "feat: add pomodoro widget CSS"
  ```

---

## Task 4: Add Pomodoro widget HTML + JS

**Files:**
- Modify: `taskboard.html` — HTML just before `</body>`, JS just before `</script>`

- [ ] **Step 4.1: Add widget HTML just before `</body>`**

  Find `</body>` (line ~1303). Insert immediately before it:

  ```html
  <!-- ─── Pomodoro Widget ──────────────────────────────── -->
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

- [ ] **Step 4.2: Add Pomodoro JS at the very end of the `<script>` block**

  Find the INIT block near the end of the `<script>` tag:
  ```js
  renderFilterChips();
  renderTimingChips();
  renderTasks();
  ```
  Insert the entire Pomodoro JS block **after** this INIT block (before `</script>`):

  ```js
  /* ═══════════════════════════════════════════════════════
     POMODORO TIMER
     ═══════════════════════════════════════════════════════ */
  const POM = {
    FOCUS_SEC: 25 * 60,
    BREAK_SEC:  5 * 60,
    mode:      'focus',
    remaining: 25 * 60,
    running:   false,
    cycles:    0,
    _interval: null,
  };

  function pomRender() {
    const m = String(Math.floor(POM.remaining / 60)).padStart(2, '0');
    const s = String(POM.remaining % 60).padStart(2, '0');
    document.getElementById('pomTimer').textContent    = `${m}:${s}`;
    document.getElementById('pomMode').textContent     = POM.mode === 'focus' ? 'Fokus' : 'Pause';
    document.getElementById('pomStartBtn').textContent = POM.running ? 'Pause' : 'Start';
    document.getElementById('pomCount').textContent    = `🍅 ${POM.cycles}`;
    document.getElementById('pomodoroWidget').classList.toggle('break-mode', POM.mode === 'break');
  }

  function pomToggle() {
    if (POM.running) {
      clearInterval(POM._interval);
      POM._interval = null; // intentional improvement over spec: null stale handle on pause too
      POM.running   = false;
    } else {
      POM.running   = true;
      POM._interval = setInterval(() => {
        POM.remaining--;
        if (POM.remaining <= 0) {
          clearInterval(POM._interval);
          POM._interval = null;
          POM.running   = false;
          if (POM.mode === 'focus') {
            POM.cycles++;
            POM.mode      = 'break';
            POM.remaining = POM.BREAK_SEC;
          } else {
            POM.mode      = 'focus';
            POM.remaining = POM.FOCUS_SEC;
          }
          pomRender(); // render AFTER mode+remaining updated — shows new mode at full time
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

  pomRender(); // render initial state
  ```

- [ ] **Step 4.3: Manual verification — widget appearance**

  Reload the page. The Pomodoro widget should appear bottom-right:
  - Shows "FOKUS" label (coral color)
  - Shows "25:00"
  - Two buttons: "Start" (coral) and "Reset" (grey)
  - Shows "🍅 0"
  - Glass card style matching existing cards

- [ ] **Step 4.4: Manual verification — timer behavior**

  To test without waiting 25 minutes, open DevTools Console and run:
  ```js
  POM.remaining = 3; // set to 3 seconds
  ```
  Then click Start. After 3 seconds:
  - Mode label changes to "PAUSE" (blue accent)
  - Timer shows "05:00"
  - Zähler shows "🍅 1"
  - Widget turns blue (break-mode class)

  Set `POM.remaining = 3` again, click Start → after 3 seconds back to Fokus, "🍅 1" stays.

- [ ] **Step 4.5: Manual verification — Reset behavior**

  1. Click Start, let a few seconds run, click Pause → timer paused
  2. Click Reset → timer back to 25:00, running = false, mode = Fokus, cycles preserved
  3. Switch to break mode (via console: `POM.mode='break'; POM.remaining=POM.BREAK_SEC; pomRender()`), click Reset → back to 05:00

- [ ] **Step 4.6: Manual verification — Reload behavior**

  Click Start, let it run a few seconds → Reload page → Timer back to 25:00 / Fokus / 🍅 0 (no state persisted, as designed).

- [ ] **Step 4.7: Commit**

  ```bash
  git add taskboard.html
  git commit -m "feat: add floating pomodoro timer widget"
  ```

---

## Task 5: Final end-to-end verification

- [ ] **Step 5.1: Full persistence checklist**

  Run through each item:
  1. Edit a task title in detail panel → Save → Reload → Title changed ✓
  2. Change status to "In Arbeit" via card dropdown → Reload → Status persists ✓
  3. Change status to "Erledigt" → wait for animation to finish → Reload → Status "Erledigt" ✓
  4. Change priority → Reload → Priority persists ✓
  5. Add new task → Reload → Task appears ✓
  6. Import Excel → Reload → Imported tasks appear (not hardcoded fallback) ✓
  7. DevTools → Application → Local Storage → `cp-tasks` key, JSON with `tasks` array + `nextId` ✓

- [ ] **Step 5.2: Full Pomodoro checklist**

  1. Widget visible bottom-right, correct glass style ✓
  2. Start → countdown runs ✓
  3. Pause mid-session → timer freezes ✓
  4. Resume → continues from paused time ✓
  5. Segment ends → mode switches cleanly (no `00:00` flash in old mode) ✓
  6. Zähler increments after focus session ✓
  7. Reload → widget resets to 25:00 / Fokus / 🍅 0 ✓

- [ ] **Step 5.3: Check no z-index conflicts**

  Open a task detail panel → Pomodoro widget is behind the detail panel overlay ✓
  Open the status dropdown on a card → Pomodoro widget is behind the dropdown ✓
  Close all panels → Pomodoro widget is fully visible and interactive ✓

- [ ] **Step 5.4: Final commit**

  ```bash
  git add taskboard.html
  git commit -m "feat: localStorage persistence + pomodoro timer complete"
  ```
