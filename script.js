const display = document.getElementById('timeDisplay');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const splitBtn = document.getElementById('splitBtn');
const clearSplitsBtn = document.getElementById('clearSplits');
const splitsList = document.getElementById('splits');
const timerFace = document.getElementById('timerFace');
const timerDisplay = document.getElementById('timerDisplay');
const stopwatchDisplay = document.getElementById('timeDisplay');
const modeButtons = document.querySelectorAll('#modeToggle .tab');
const themeToggleCheckbox = document.getElementById('themeToggleCheckbox');
const timerInputsWrapper = document.getElementById('timerInputs');
const timerMinutesInput = document.getElementById('timerMinutes');
const timerSecondsInput = document.getElementById('timerSeconds');
const timerStartBtn = document.getElementById('timerStartBtn');
const timerPauseBtn = document.getElementById('timerPauseBtn');
const timerResetBtn = document.getElementById('timerResetBtn');
const stopwatchControls = document.querySelector('.stopwatch-controls');
const timerControls = document.querySelector('.timer-controls');
const progressRingFg = document.getElementById('progressRingFg');

let intervalId = null;
let startTimestamp = null;
let elapsedMs = 0;
let lastWholeSecond = 0;
const splitsData = [];
let currentMode = 'stopwatch';

let timerIntervalId = null;
let timerLastTimestamp = null;
let timerRemainingMs = 0;
let timerInitialMs = 0;
let didPlayAlarm = false;
let progressCircumference = 0;

const initProgressRing = () => {
    if (!progressRingFg) return;
    const radius = progressRingFg.r.baseVal.value;
    progressCircumference = 2 * Math.PI * radius;
    progressRingFg.style.strokeDasharray = `${progressCircumference}`;
    progressRingFg.style.strokeDashoffset = `${progressCircumference}`;
};

const setProgress = (fraction) => {
    if (!progressRingFg || !progressCircumference) return;
    const clamped = Math.max(0, Math.min(1, fraction));
    const offset = progressCircumference * (1 - clamped);
    progressRingFg.style.strokeDashoffset = `${offset}`;
};

const triggerTickPulse = () => {
    display.classList.remove('tick-pop');
    // force reflow to restart animation
    void display.offsetWidth;
    display.classList.add('tick-pop');
};

const formatTime = (ms) => {
    const totalMs = Math.max(ms, 0);
    const minutes = Math.floor(totalMs / 60000);
    const seconds = Math.floor((totalMs % 60000) / 1000);
    const centiseconds = Math.floor((totalMs % 1000) / 10);

    const pad = (value) => String(value).padStart(2, '0');
    return `${pad(minutes)}:${pad(seconds)}.${pad(centiseconds)}`;
};

const updateDisplay = (ms) => {
    display.textContent = formatTime(ms);
};

const updateButtons = (isRunning) => {
    const hasTime = elapsedMs > 0;
    startBtn.disabled = isRunning;
    pauseBtn.disabled = !isRunning;
    splitBtn.disabled = !isRunning;
    resetBtn.disabled = !hasTime;
    clearSplitsBtn.disabled = splitsList.children.length === 0;
    startBtn.textContent = hasTime ? '▶ Resume' : '▶ Start';
};

const tick = () => {
    const now = performance.now();
    elapsedMs += now - startTimestamp;
    startTimestamp = now;
    updateDisplay(elapsedMs);
    // Stopwatch progress loops every 60 seconds
    if (progressCircumference) {
        const fraction = (elapsedMs % 60000) / 60000;
        setProgress(fraction);
    }
    const secondsNow = Math.floor(elapsedMs / 1000);
    if (secondsNow !== lastWholeSecond) {
        lastWholeSecond = secondsNow;
        triggerTickPulse();
    }
};

const setVisualRunningState = (isRunning) => {
    timerFace.classList.toggle('running', isRunning);
    timerFace.classList.toggle('paused', !isRunning);
};

const startStopwatch = () => {
    if (intervalId) return;
    startTimestamp = performance.now();
    intervalId = setInterval(tick, 10);
    lastWholeSecond = Math.floor(elapsedMs / 1000);
    updateButtons(true);
    setVisualRunningState(true);
};

const pauseStopwatch = () => {
    if (!intervalId) return;
    tick();
    clearInterval(intervalId);
    intervalId = null;
    startTimestamp = null;
    updateButtons(false);
    setVisualRunningState(false);
};

const resetStopwatch = () => {
    if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
    }
    elapsedMs = 0;
    startTimestamp = null;
    lastWholeSecond = 0;
    updateDisplay(0);
    updateButtons(false);
    setVisualRunningState(false);
    if (progressCircumference) {
        setProgress(0);
    }
};

const addSplit = () => {
    if (!intervalId) return;
    const lapNumber = splitsData.length + 1;
    const previousElapsed = splitsData.length ? splitsData[splitsData.length - 1].elapsedMs : 0;
    const lapDuration = elapsedMs - previousElapsed;
    splitsData.push({
        lapNumber,
        elapsedMs,
        lapDuration
    });
    renderSplits();
    splitsList.scrollTop = splitsList.scrollHeight;
    updateButtons(true);
};

const clearSplits = () => {
    splitsData.length = 0;
    splitsList.innerHTML = '';
    updateButtons(intervalId !== null);
};

function renderSplits() {
    splitsList.innerHTML = '';
    if (!splitsData.length) return;

    const durations = splitsData.map((split) => split.lapDuration);
    const fastestDuration = Math.min(...durations);
    const slowestDuration = Math.max(...durations);
    const showBadges = splitsData.length > 1 && fastestDuration !== slowestDuration;

    splitsData.forEach((split) => {
        const item = document.createElement('li');
        item.classList.add('split-row');

        const left = document.createElement('div');
        left.className = 'split-left';
        const label = document.createElement('span');
        label.textContent = `Lap ${String(split.lapNumber).padStart(2, '0')}`;
        left.appendChild(label);

        if (showBadges && split.lapDuration === fastestDuration) {
            const badge = document.createElement('span');
            badge.textContent = 'FASTEST';
            badge.className = 'split-badge fastest';
            left.appendChild(badge);
            item.classList.add('fastest');
        }

        if (showBadges && split.lapDuration === slowestDuration) {
            const badge = document.createElement('span');
            badge.textContent = 'SLOWEST';
            badge.className = 'split-badge slowest';
            left.appendChild(badge);
            item.classList.add('slowest');
        }

        const right = document.createElement('div');
        right.className = 'split-times';
        const lapSpan = document.createElement('span');
        lapSpan.className = 'split-duration';
        lapSpan.textContent = `+${formatTime(split.lapDuration)}`;

        const totalSpan = document.createElement('span');
        totalSpan.className = 'split-total';
        totalSpan.textContent = formatTime(split.elapsedMs);

        right.append(lapSpan, totalSpan);
        item.append(left, right);
        splitsList.appendChild(item);
    });
}

const isInputFocused = () => {
    const active = document.activeElement;
    return active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable);
};

const formatTimer = (ms) => {
    const total = Math.max(0, Math.floor(ms / 1000));
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    const pad = (value) => String(value).padStart(2, '0');
    return `${pad(minutes)}:${pad(seconds)}`;
};

const updateTimerDisplay = (ms) => {
    timerDisplay.textContent = formatTimer(ms);
};

const updateTimerButtons = (isRunning, hasValue) => {
    timerStartBtn.disabled = isRunning || !hasValue;
    timerPauseBtn.disabled = !isRunning;
    timerResetBtn.disabled = !hasValue;
    timerMinutesInput.disabled = isRunning;
    timerSecondsInput.disabled = isRunning;
};

const getTimerInputMs = () => {
    const minutes = Math.max(0, Math.min(599, parseInt(timerMinutesInput.value, 10) || 0));
    const seconds = Math.max(0, Math.min(59, parseInt(timerSecondsInput.value, 10) || 0));
    timerMinutesInput.value = minutes;
    timerSecondsInput.value = seconds;
    return (minutes * 60 + seconds) * 1000;
};

const resetTimerState = () => {
    if (timerIntervalId) {
        clearInterval(timerIntervalId);
        timerIntervalId = null;
    }
    timerRemainingMs = getTimerInputMs();
    timerInitialMs = timerRemainingMs;
    timerLastTimestamp = null;
    didPlayAlarm = false;
    timerDisplay.classList.remove('time-up');
    updateTimerDisplay(timerRemainingMs);
    updateTimerButtons(false, timerRemainingMs > 0);
    setVisualRunningState(false);
    if (progressCircumference) {
        const hasDuration = timerInitialMs > 0;
        setProgress(hasDuration ? 1 : 0);
    }
};

const playSoftAlarm = () => {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.65);
    } catch (e) {
        // silent fail for unsupported env
    }
};

const finishTimer = () => {
    if (timerIntervalId) {
        clearInterval(timerIntervalId);
        timerIntervalId = null;
    }
    timerRemainingMs = 0;
    updateTimerDisplay(0);
    timerDisplay.textContent = 'TIME UP';
    timerDisplay.classList.add('time-up');
    setVisualRunningState(false);
    updateTimerButtons(false, false);
    if (progressCircumference) {
        setProgress(0);
    }
    if (!didPlayAlarm) {
        playSoftAlarm();
        didPlayAlarm = true;
    }
};

const tickTimer = () => {
    const now = performance.now();
    const delta = now - (timerLastTimestamp || now);
    timerLastTimestamp = now;
    timerRemainingMs -= delta;
    if (timerRemainingMs <= 0) {
        finishTimer();
        return;
    }
    updateTimerDisplay(timerRemainingMs);
    if (progressCircumference && timerInitialMs > 0) {
        const fraction = timerRemainingMs / timerInitialMs;
        setProgress(fraction);
    }
};

const startTimer = () => {
    if (timerIntervalId) return;
    if (!timerRemainingMs) {
        timerRemainingMs = getTimerInputMs();
        timerInitialMs = timerRemainingMs;
    }
    if (timerRemainingMs <= 0) {
        updateTimerButtons(false, false);
        return;
    }
    timerLastTimestamp = performance.now();
    timerIntervalId = setInterval(tickTimer, 100);
    setVisualRunningState(true);
    updateTimerButtons(true, true);
};

const pauseTimer = () => {
    if (!timerIntervalId) return;
    tickTimer();
    clearInterval(timerIntervalId);
    timerIntervalId = null;
    setVisualRunningState(false);
    updateTimerButtons(false, timerRemainingMs > 0);
};

const resetTimer = () => {
    pauseTimer();
    resetTimerState();
};

const setMode = (mode) => {
    if (mode === currentMode) return;
    if (mode === 'timer') {
        pauseStopwatch();
        setVisualRunningState(timerIntervalId !== null);
    } else {
        pauseTimer();
        timerDisplay.classList.remove('time-up');
        setVisualRunningState(intervalId !== null);
    }
    currentMode = mode;
    modeButtons.forEach((btn) => btn.classList.toggle('active', btn.dataset.mode === mode));
    const isTimer = mode === 'timer';
    timerInputsWrapper.classList.toggle('hidden', !isTimer);
    timerControls.classList.toggle('hidden', !isTimer);
    timerDisplay.classList.toggle('hidden', !isTimer);
    stopwatchDisplay.classList.toggle('hidden', isTimer);
    stopwatchControls.classList.toggle('hidden', isTimer);
    document.body.classList.add('mode-fade');
    setTimeout(() => document.body.classList.remove('mode-fade'), 200);
    document.body.dataset.mode = mode;
};

const setupKeyboardShortcuts = () => {
    document.addEventListener('keydown', (event) => {
        if (isInputFocused()) return;

        const key = event.key.toLowerCase();
        if (event.code === 'Space') {
            event.preventDefault();
            if (currentMode === 'stopwatch') {
                intervalId ? pauseStopwatch() : startStopwatch();
            } else {
                timerIntervalId ? pauseTimer() : startTimer();
            }
        } else if (key === 'l') {
            if (currentMode === 'stopwatch') addSplit();
        } else if (key === 'r') {
            if (currentMode === 'stopwatch') resetStopwatch();
            else resetTimer();
        }
    });
};

const setupButtonRipple = () => {
    const pills = document.querySelectorAll('.pill');
    pills.forEach((btn) => {
        btn.addEventListener('pointerdown', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            btn.style.setProperty('--ripple-x', `${x}%`);
            btn.style.setProperty('--ripple-y', `${y}%`);
        });
    });
};

const applyTheme = (theme) => {
    const normalized = theme === 'light' ? 'light' : 'dark';
    if (normalized === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
    } else {
        document.documentElement.removeAttribute('data-theme');
    }
    localStorage.setItem('theme', normalized);
    // Sync checkbox: checked = dark, unchecked = light
    if (themeToggleCheckbox) {
        themeToggleCheckbox.checked = normalized === 'dark';
    }
};

const setupTheme = () => {
    const stored = localStorage.getItem('theme');
    if (stored === 'light') {
        applyTheme('light');
    } else {
        applyTheme('dark');
    }
    // Connect checkbox to theme logic
    if (themeToggleCheckbox) {
        themeToggleCheckbox.addEventListener('change', () => {
            const next = themeToggleCheckbox.checked ? 'dark' : 'light';
            applyTheme(next);
        });
    }
};

const setupModeToggle = () => {
    modeButtons.forEach((btn) => {
        btn.addEventListener('click', () => setMode(btn.dataset.mode));
    });
};

timerMinutesInput.addEventListener('input', () => {
    if (timerIntervalId) return;
    timerRemainingMs = getTimerInputMs();
    timerInitialMs = timerRemainingMs;
    timerDisplay.classList.remove('time-up');
    didPlayAlarm = false;
    updateTimerDisplay(timerRemainingMs);
    updateTimerButtons(false, timerRemainingMs > 0);
});

timerSecondsInput.addEventListener('input', () => {
    if (timerIntervalId) return;
    timerRemainingMs = getTimerInputMs();
    timerInitialMs = timerRemainingMs;
    timerDisplay.classList.remove('time-up');
    didPlayAlarm = false;
    updateTimerDisplay(timerRemainingMs);
    updateTimerButtons(false, timerRemainingMs > 0);
});

startBtn.addEventListener('click', startStopwatch);
pauseBtn.addEventListener('click', pauseStopwatch);
resetBtn.addEventListener('click', resetStopwatch);
splitBtn.addEventListener('click', addSplit);
clearSplitsBtn.addEventListener('click', clearSplits);
timerStartBtn.addEventListener('click', startTimer);
timerPauseBtn.addEventListener('click', pauseTimer);
timerResetBtn.addEventListener('click', resetTimer);

// Initialize default state
updateDisplay(0);
updateButtons(false);
setVisualRunningState(false);
setupKeyboardShortcuts();
setupButtonRipple();
setupTheme();
setupModeToggle();
initProgressRing();
document.body.dataset.mode = currentMode;
resetTimerState();

