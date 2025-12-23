## Stopwatch + Timer Web App

A lightweight Stopwatch + Timer web app with millisecond precision, lap tracking, and a phone-like countdown timer. Built with plain HTML, CSS, and vanilla JavaScript.

### Modes
- **Stopwatch mode**
  - Millisecond-precision stopwatch (updates every 10ms).
  - Start, Pause, Resume, Reset controls with proper button states.
  - Split/Lap capture with auto-numbering and a scrollable splits list in the left panel.
  - Clear-all splits action.

- **Timer mode**
  - Countdown timer with **Minutes** and **Seconds** inputs.
  - Timer controls (Start, Pause, Reset) live in the **left panel** inside a dedicated “Timer” card.
  - The circular timer on the right shows the remaining time only, with a progress ring and “TIME UP” state when finished.

### UI & Theming
- Monospace digital display inside a stylized circular face.
- Left panel switches between **Splits** (Stopwatch) and **Timer settings** (Timer).
- Responsive layout for desktop and mobile.
- Light/Dark theme toggle using the pill button in the top bar.

### Getting Started
1. Open `index.html` in any modern browser (Chrome, Edge, Firefox, Safari).
2. Use the **mode toggle** in the top bar to switch between **Stopwatch** and **Timer**.
3. In **Stopwatch** mode:
   - Click `▶ Start` to begin timing.
   - Use `⏸ Pause`, `▶ Resume`, `⟲ Reset`, and `⏱ Split` as needed.
   - Use `🧹 Clear` in the left panel to remove all recorded splits.
4. In **Timer** mode:
   - Set **Min** and **Sec** in the left panel Timer card.
   - Use `▶ Start`, `⏸ Pause`, and `⟲ Reset` buttons in the same card.

### Files
- `index.html` — structure, Stopwatch/Timer mode layout, and control placement.
- `style.css` — gradients, circular face, pill buttons, splits panel, and Timer card styling.
- `script.js` — stopwatch logic, timer logic, button state handling, time formatting, and splits management.

### Notes
- Stopwatch display format: `MM:SS.cs` (centiseconds).
- Timer display format: `MM:SS`.
- Timing uses `performance.now()` for better millisecond accuracy.
- Buttons are disabled when their action is unavailable to avoid accidental clicks.


