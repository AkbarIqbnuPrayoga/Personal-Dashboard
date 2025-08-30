// Global variables
let currentTimer = null;
let timerInterval = null;
let isTimerRunning = false;
let todos = [];
let currentTodoIndex = -1;

// Music variables
let musicFiles = [];
let currentTrackIndex = 0;
let audioPlayer = null;
let isPlaying = false;

// Time update variables
let timeUpdateInterval = null;

// Profile picture functionality
function changeProfilePicture() {
    document.getElementById('file-input').click();
}

function handleImageUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const profileImg = document.getElementById('profile-img');
            const profileIcon = document.getElementById('profile-icon');
            
            profileImg.src = e.target.result;
            profileImg.style.display = 'block';
            profileIcon.style.display = 'none';
        };
        reader.readAsDataURL(file);
    }
}

// Name editing functionality
function editName() {
    const currentName = document.getElementById('profile-name').textContent;
    document.getElementById('name-input').value = currentName;
    new bootstrap.Modal(document.getElementById('nameModal')).show();
}

function saveName() {
    const newName = document.getElementById('name-input').value.trim();
    if (newName) {
        document.getElementById('profile-name').textContent = newName;
        bootstrap.Modal.getInstance(document.getElementById('nameModal')).hide();
    }
}

// Info editing functionality
function editInfo() {
    const currentInfo = document.getElementById('profile-info').textContent;
    document.getElementById('info-input').value = currentInfo !== 'Click to add info' ? currentInfo : '';
    new bootstrap.Modal(document.getElementById('infoModal')).show();
}

function saveInfo() {
    const newInfo = document.getElementById('info-input').value.trim();
    if (newInfo) {
        document.getElementById('profile-info').textContent = newInfo;
    } else {
        document.getElementById('profile-info').textContent = 'Click to add info';
    }
    bootstrap.Modal.getInstance(document.getElementById('infoModal')).hide();
}

// App opening functionality
function openApp(app) {
    const urls = {
        whatsapp: 'whatsapp://',
        instagram: 'https://instagram.com',
        facebook: 'https://facebook.com/marketplace',
        tiktok: 'tiktok://'
    };
    
    // For mobile apps, try to open native app first, fallback to web
    const fallbackUrls = {
        whatsapp: 'https://web.whatsapp.com',
        instagram: 'https://instagram.com',
        facebook: 'https://facebook.com/marketplace',
        tiktok: 'https://tiktok.com'
    };
    
    if (urls[app]) {
        // Try to open native app
        window.location.href = urls[app];
        
        // Fallback to web version after a short delay if native app doesn't open
        setTimeout(() => {
            window.open(fallbackUrls[app], '_blank');
        }, 1000);
    }
}

function toggleWeatherDetails() {
    alert('Weather details: Sunny, 28°C in Bekasi. Light wind from the east.');
}

// Music player functionality
function handleMusicUpload(event) {
    const files = Array.from(event.target.files);
    musicFiles = [];
    
    files.forEach(file => {
        if (file.type.startsWith('audio/')) {
            const url = URL.createObjectURL(file);
            musicFiles.push({
                name: file.name,
                url: url,
                file: file
            });
        }
    });
    
    if (musicFiles.length > 0) {
        currentTrackIndex = 0;
        loadTrack(currentTrackIndex);
    }
}

function loadTrack(index) {
    if (musicFiles.length === 0) return;
    
    const track = musicFiles[index];
    if (!audioPlayer) {
        audioPlayer = document.getElementById('audio-player');
    }
    
    audioPlayer.src = track.url;
    
    // Extract song name (remove file extension)
    const songName = track.name.replace(/\.[^/.]+$/, "");
    document.getElementById('song-title').textContent = songName;
    document.getElementById('artist-name').textContent = `Track ${index + 1} of ${musicFiles.length}`;
    
    // Reset progress
    document.getElementById('music-progress').style.width = '0%';
    document.getElementById('current-time').textContent = '0:00';
}

function toggleMusic() {
    if (musicFiles.length === 0) {
        document.getElementById('music-files').click();
        return;
    }
    
    if (!audioPlayer) {
        audioPlayer = document.getElementById('audio-player');
    }
    
    const playIcon = document.getElementById('music-play-icon');
    
    if (isPlaying) {
        audioPlayer.pause();
        playIcon.className = 'fas fa-play';
        isPlaying = false;
    } else {
        audioPlayer.play().catch(e => {
            console.log('Audio play failed:', e);
        });
        playIcon.className = 'fas fa-pause';
        isPlaying = true;
    }
}

function nextTrack() {
    if (musicFiles.length === 0) return;
    
    currentTrackIndex = (currentTrackIndex + 1) % musicFiles.length;
    loadTrack(currentTrackIndex);
    
    if (isPlaying) {
        setTimeout(() => {
            audioPlayer.play().catch(e => console.log('Audio play failed:', e));
        }, 100);
    }
}

function previousTrack() {
    if (musicFiles.length === 0) return;
    
    currentTrackIndex = currentTrackIndex === 0 ? musicFiles.length - 1 : currentTrackIndex - 1;
    loadTrack(currentTrackIndex);
    
    if (isPlaying) {
        setTimeout(() => {
            audioPlayer.play().catch(e => console.log('Audio play failed:', e));
        }, 100);
    }
}

function updateProgress() {
    if (!audioPlayer || audioPlayer.duration === 0) return;
    
    const progress = (audioPlayer.currentTime / audioPlayer.duration) * 100;
    document.getElementById('music-progress').style.width = progress + '%';
    document.getElementById('current-time').textContent = formatTime(audioPlayer.currentTime);
}

function updateDuration() {
    if (!audioPlayer) return;
    document.getElementById('total-time').textContent = formatTime(audioPlayer.duration);
}

function seekMusic(event) {
    if (!audioPlayer || musicFiles.length === 0) return;
    
    const progressBar = event.currentTarget;
    const rect = progressBar.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const percentage = x / rect.width;
    
    audioPlayer.currentTime = percentage * audioPlayer.duration;
}

function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Todo functionality
function showAddTodoModal() {
    document.getElementById('todo-text').value = '';
    document.getElementById('todo-hours').value = '0';
    document.getElementById('todo-minutes').value = '0';
    document.getElementById('todo-seconds').value = '0';
    new bootstrap.Modal(document.getElementById('todoModal')).show();
}

function addTodo() {
    const text = document.getElementById('todo-text').value.trim();
    const hours = parseInt(document.getElementById('todo-hours').value) || 0;
    const minutes = parseInt(document.getElementById('todo-minutes').value) || 0;
    const seconds = parseInt(document.getElementById('todo-seconds').value) || 0;
    
    const totalSeconds = (hours * 3600) + (minutes * 60) + seconds;
    
    if (text && totalSeconds > 0) {
        const todo = {
            id: Date.now(),
            text: text,
            hours: hours,
            minutes: minutes,
            seconds: seconds,
            totalSeconds: totalSeconds,
            completed: false
        };
        
        todos.push(todo);
        renderTodos();
        bootstrap.Modal.getInstance(document.getElementById('todoModal')).hide();
    }
}

function renderTodos() {
    const todoList = document.getElementById('todo-list');
    todoList.innerHTML = '';
    
    if (todos.length === 0) {
        todoList.innerHTML = '<div class="empty-todo">No todos yet. Click + to add one!</div>';
        return;
    }
    
    todos.forEach((todo, index) => {
        const todoItem = document.createElement('div');
        todoItem.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        
        let timeDisplay = '';
        if (todo.hours > 0) timeDisplay += `${todo.hours}h `;
        if (todo.minutes > 0) timeDisplay += `${todo.minutes}m `;
        if (todo.seconds > 0) timeDisplay += `${todo.seconds}s`;
        
        todoItem.innerHTML = `
            <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''} 
                   onchange="toggleTodoComplete(${index})">
            <div class="todo-content">
                <div>${todo.text}</div>
            </div>
            <div class="todo-time">${timeDisplay}</div>
            <button class="btn btn-sm btn-light ms-2" onclick="startTodoTimer(${index})" 
                    ${todo.completed ? 'disabled' : ''}>
                <i class="fas fa-play"></i>
            </button>
        `;
        todoList.appendChild(todoItem);
    });
}

function toggleTodoComplete(index) {
    todos[index].completed = !todos[index].completed;
    renderTodos();
}

function startTodoTimer(index) {
    if (isTimerRunning) {
        alert('Timer is already running!');
        return;
    }
    
    currentTodoIndex = index;
    const todo = todos[index];
    startTimer(todo.totalSeconds);
}

// Timer functionality
function startTimer(seconds) {
    if (isTimerRunning) return;
    
    isTimerRunning = true;
    currentTimer = seconds;
    
    const timerSection = document.getElementById('timer-section');
    timerSection.classList.add('timer-active');
    
    timerInterval = setInterval(() => {
        updateTimerDisplay();
        
        if (currentTimer <= 0) {
            stopTimer();
            playCompletionSound();
            
            if (currentTodoIndex >= 0) {
                todos[currentTodoIndex].completed = true;
                renderTodos();
                currentTodoIndex = -1;
            }
            return;
        }
        
        currentTimer--;
    }, 1000);
}

function stopTimer() {
    isTimerRunning = false;
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    
    const timerSection = document.getElementById('timer-section');
    timerSection.classList.remove('timer-active');
    
    currentTimer = null;
    updateTimerDisplay();
}

function toggleTimer() {
    if (isTimerRunning) {
        stopTimer();
    } else {
        // Start a default 25-minute timer if no todo is selected
        if (currentTodoIndex < 0) {
            startTimer(25 * 60); // 25 minutes in seconds
        }
    }
}

function updateTimerDisplay() {
    const timerElement = document.getElementById('timer');
    
    if (currentTimer === null) {
        timerElement.textContent = '00:00:00';
        return;
    }
    
    const hours = Math.floor(currentTimer / 3600);
    const minutes = Math.floor((currentTimer % 3600) / 60);
    const seconds = currentTimer % 60;
    
    const timeString = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    timerElement.textContent = timeString;
}

// Sound functionality with 3 repetitions
function playCompletionSound() {
    let playCount = 0;
    
    function playBeep() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(1000, audioContext.currentTime + 0.1);
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2);
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
            
            playCount++;
            if (playCount < 3) {
                setTimeout(playBeep, 700); // Play again after 700ms
            }
        } catch (error) {
            console.log('Audio context not supported');
        }
    }
    
    playBeep();
}

// Real-time clock functionality
function updateRealTime() {
    const now = new Date();
    
    document.getElementById('hours').textContent = String(now.getHours()).padStart(2, '0');
    document.getElementById('minutes').textContent = String(now.getMinutes()).padStart(2, '0');
    document.getElementById('seconds').textContent = String(now.getSeconds()).padStart(2, '0');
    document.getElementById('milliseconds').textContent = String(now.getMilliseconds()).padStart(3, '0');
}

// Battery API functionality
async function updateBatteryInfo() {
    if ('getBattery' in navigator) {
        try {
            const battery = await navigator.getBattery();
            const batteryPercentage = Math.round(battery.level * 100);
            const batteryFill = document.getElementById('battery-fill');
            const batteryPercentageElement = document.getElementById('battery-percentage');
            
            batteryPercentageElement.textContent = `${batteryPercentage}%`;
            batteryFill.style.width = `${batteryPercentage}%`;
            
            batteryFill.classList.remove('low', 'medium', 'charging');
            if (battery.charging) {
                batteryFill.classList.add('charging');
            } else if (batteryPercentage <= 20) {
                batteryFill.classList.add('low');
            } else if (batteryPercentage <= 50) {
                batteryFill.classList.add('medium');
            }
            
            battery.addEventListener('chargingchange', updateBatteryInfo);
            battery.addEventListener('levelchange', updateBatteryInfo);
            
        } catch (error) {
            console.log('Battery API not supported or permission denied');
            document.getElementById('battery-percentage').textContent = '85%';
        }
    } else {
        console.log('Battery API not supported');
        document.getElementById('battery-percentage').textContent = '85%';
    }
}

// Storage API functionality
function updateStorageInfo() {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
        navigator.storage.estimate().then(estimate => {
            const usedGB = (estimate.usage / (1024 * 1024 * 1024)).toFixed(1);
            const totalGB = (estimate.quota / (1024 * 1024 * 1024)).toFixed(0);
            document.getElementById('storage-info').textContent = `${usedGB}/${totalGB}GB`;
        }).catch(() => {
            document.getElementById('storage-info').textContent = '64GB';
        });
    } else {
        document.getElementById('storage-info').textContent = '64GB';
    }
}

// Network information functionality
function updateNetworkInfo() {
    if ('connection' in navigator) {
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        if (connection) {
            let networkType = connection.effectiveType || connection.type || '4G';
            networkType = networkType.toUpperCase();
            if (networkType === 'SLOW-2G') networkType = '2G';
            if (networkType === 'FAST-2G') networkType = '3G';
            document.getElementById('network-info').textContent = networkType;
        }
    }
}

// Memory information functionality
function updateMemoryInfo() {
    if ('memory' in performance) {
        const memoryInfo = performance.memory;
        const totalGB = (memoryInfo.jsHeapSizeLimit / (1024 * 1024 * 1024)).toFixed(1);
        document.getElementById('memory-info').textContent = `${totalGB}GB`;
    } else {
        document.getElementById('memory-info').textContent = '8GB';
    }
}

// Weather functionality
function updateWeather() {
    const today = new Date();
    const options = { 
        weekday: 'short', 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    };
    const dateString = today.toLocaleDateString('en-US', options);
    document.getElementById('weather-date').textContent = dateString;
    
    const weatherConditions = [
        { temp: '28°C', icon: 'fas fa-sun', desc: 'Sunny' },
        { temp: '25°C', icon: 'fas fa-cloud-sun', desc: 'Partly Cloudy' },
        { temp: '22°C', icon: 'fas fa-cloud-rain', desc: 'Light Rain' }
    ];
    
    const currentWeather = weatherConditions[0];
    document.getElementById('weather-temp').textContent = currentWeather.temp;
    document.querySelector('.weather-icon').className = `${currentWeather.icon} weather-icon`;
}

// Initialize app
function initApp() {
    updateTimerDisplay();
    updateWeather();
    updateBatteryInfo();
    updateStorageInfo();
    updateNetworkInfo();
    updateMemoryInfo();
    renderTodos();
    
    // Start real-time clock with milliseconds
    timeUpdateInterval = setInterval(updateRealTime, 10); // Update every 10ms for smooth milliseconds
    
    // Update battery info every 30 seconds
    setInterval(updateBatteryInfo, 30000);
    
    // Initialize audio player
    audioPlayer = document.getElementById('audio-player');
}

// Start the app
document.addEventListener('DOMContentLoaded', initApp);