// Stopwatch state
let startTime = 0;
let elapsedTime = 0;
let timerInterval = null;
let isRunning = false;
let laps = [];

// DOM Elements
const hoursDisplay = document.getElementById('hours');
const minutesDisplay = document.getElementById('minutes');
const secondsDisplay = document.getElementById('seconds');
const millisecondsDisplay = document.getElementById('milliseconds');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const lapBtn = document.getElementById('lapBtn');
const resetBtn = document.getElementById('resetBtn');
const clearLapsBtn = document.getElementById('clearLapsBtn');
const lapsList = document.getElementById('lapsList');
const statusMessage = document.getElementById('statusMessage');
const lapCount = document.getElementById('lapCount');
const fastestLap = document.getElementById('fastestLap');
const slowestLap = document.getElementById('slowestLap');
const avgLap = document.getElementById('avgLap');

// Format time with leading zeros
function formatTime(value) {
    return String(Math.floor(value)).padStart(2, '0');
}

// Update display
function updateDisplay() {
    const totalMilliseconds = elapsedTime;
    const hours = totalMilliseconds / 3600000;
    const minutes = (totalMilliseconds % 3600000) / 60000;
    const seconds = (totalMilliseconds % 60000) / 1000;
    const milliseconds = (totalMilliseconds % 1000) / 10;

    hoursDisplay.textContent = formatTime(hours);
    minutesDisplay.textContent = formatTime(minutes);
    secondsDisplay.textContent = formatTime(seconds);
    millisecondsDisplay.textContent = formatTime(milliseconds);
}

// Start stopwatch
function start() {
    if (!isRunning) {
        startTime = Date.now() - elapsedTime;
        timerInterval = setInterval(() => {
            elapsedTime = Date.now() - startTime;
            updateDisplay();
        }, 10);
        isRunning = true;
        startBtn.style.display = 'none';
        pauseBtn.style.display = 'flex';
        lapBtn.disabled = false;
        statusMessage.textContent = 'Running...';
    }
}

// Pause stopwatch
function pause() {
    if (isRunning) {
        clearInterval(timerInterval);
        isRunning = false;
        pauseBtn.style.display = 'none';
        startBtn.style.display = 'flex';
        statusMessage.textContent = 'Paused';
    }
}

// Reset stopwatch
function reset() {
    if (confirm('Are you sure you want to reset the stopwatch? This will not clear lap times.')) {
        clearInterval(timerInterval);
        startTime = 0;
        elapsedTime = 0;
        isRunning = false;
        laps = [];
        
        pauseBtn.style.display = 'none';
        startBtn.style.display = 'flex';
        lapBtn.disabled = true;
        clearLapsBtn.style.display = 'none';
        
        updateDisplay();
        statusMessage.textContent = 'Reset complete';
        clearLapsList();
        updateStats();
    }
}

// Record lap time
function recordLap() {
    if (isRunning) {
        const lapTime = elapsedTime;
        laps.push(lapTime);
        
        addLapToList(lapTime);
        updateStats();
        statusMessage.textContent = `Lap ${laps.length} recorded!`;
        
        if (laps.length > 0) {
            clearLapsBtn.style.display = 'block';
        }
    }
}

// Convert milliseconds to formatted time string
function msToTimeString(ms) {
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    const milliseconds = Math.floor((ms % 1000) / 10);
    
    return `${formatTime(hours)}:${formatTime(minutes)}:${formatTime(seconds)}.${formatTime(milliseconds)}`;
}

// Add lap to list
function addLapToList(lapTime) {
    if (lapsList.querySelector('.no-laps')) {
        lapsList.innerHTML = '';
    }
    
    const lapItem = document.createElement('div');
    lapItem.className = 'lap-item';
    
    const lapNumber = document.createElement('span');
    lapNumber.className = 'lap-number';
    lapNumber.textContent = `Lap ${laps.length}`;
    
    const lapTimeDisplay = document.createElement('span');
    lapTimeDisplay.className = 'lap-time';
    lapTimeDisplay.textContent = msToTimeString(lapTime);
    
    const lapDelta = document.createElement('span');
    lapDelta.className = 'lap-delta';
    
    // Calculate delta time (difference from previous lap or total time)
    let deltaTime = lapTime;
    if (laps.length > 1) {
        deltaTime = lapTime - laps[laps.length - 2];
    }
    lapDelta.textContent = `+${msToTimeString(deltaTime)}`;
    
    const lapInfo = document.createElement('div');
    lapInfo.className = 'lap-info';
    lapInfo.appendChild(lapTimeDisplay);
    lapInfo.appendChild(lapDelta);
    
    lapItem.appendChild(lapNumber);
    lapItem.appendChild(lapInfo);
    
    lapsList.insertBefore(lapItem, lapsList.firstChild);
    lapCount.textContent = laps.length;
}

// Clear lap list
function clearLapsList() {
    lapsList.innerHTML = '<p class="no-laps">No laps recorded yet</p>';
    lapCount.textContent = '0';
}

// Update statistics
function updateStats() {
    if (laps.length === 0) {
        fastestLap.textContent = '--:--:--';
        slowestLap.textContent = '--:--:--';
        avgLap.textContent = '--:--:--';
        return;
    }
    
    const fastest = Math.min(...laps);
    const slowest = Math.max(...laps);
    const average = laps.reduce((a, b) => a + b, 0) / laps.length;
    
    fastestLap.textContent = msToTimeString(fastest);
    slowestLap.textContent = msToTimeString(slowest);
    avgLap.textContent = msToTimeString(average);
    
    // Highlight fastest and slowest laps
    const lapItems = document.querySelectorAll('.lap-item');
    lapItems.forEach((item, index) => {
        const itemLapTime = laps[laps.length - 1 - index];
        const delta = item.querySelector('.lap-delta');
        
        delta.classList.remove('fastest', 'slowest');
        
        if (itemLapTime === fastest) {
            delta.classList.add('fastest');
        } else if (itemLapTime === slowest) {
            delta.classList.add('slowest');
        }
    });
}

// Clear all laps
function clearLaps() {
    if (confirm('Are you sure you want to clear all lap times?')) {
        laps = [];
        clearLapsList();
        updateStats();
        statusMessage.textContent = 'Lap times cleared';
    }
}

// Event listeners
startBtn.addEventListener('click', start);
pauseBtn.addEventListener('click', pause);
resetBtn.addEventListener('click', reset);
lapBtn.addEventListener('click', recordLap);
clearLapsBtn.addEventListener('click', clearLaps);

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        if (isRunning) {
            pause();
        } else {
            start();
        }
    } else if (e.code === 'KeyL') {
        recordLap();
    } else if (e.code === 'KeyR') {
        reset();
    }
});

// Initialize display
updateDisplay();
lapBtn.disabled = true;
