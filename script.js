// Game State
let score = 0;
let timeLeft = 30;
let timerInterval = null;
let currentColorName = '';
let currentColorValue = '';
let difficulty = 'easy';
let totalAttempts = 0;
let correctAttempts = 0;
let combo = 0;
let maxCombo = 0;
let bestScore = localStorage.getItem('bestScore') || 0;

// Color palette
const colors = {
    RED: '#f5576c',
    BLUE: '#4facfe',
    GREEN: '#43e97b',
    YELLOW: '#fee140',
    PURPLE: '#764ba2',
    ORANGE: '#fa709a',
    PINK: '#f093fb',
    CYAN: '#00f2fe'
};

// DOM Elements
const startScreen = document.getElementById('start-screen');
const playScreen = document.getElementById('play-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const btnStart = document.getElementById('btn-start');
const btnRestart = document.getElementById('btn-restart');
const btnMenu = document.getElementById('btn-menu');
const scoreDisplay = document.getElementById('score');
const timerDisplay = document.getElementById('timer');
const bestScoreDisplay = document.getElementById('best-score');
const colorWord = document.getElementById('color-word');
const optionsGrid = document.getElementById('options-grid');
const comboIndicator = document.getElementById('combo-indicator');
const finalScoreDisplay = document.getElementById('final-score');
const accuracyDisplay = document.getElementById('accuracy');
const maxComboDisplay = document.getElementById('max-combo');
const difficultyButtons = document.querySelectorAll('.difficulty-btn');

// Initialize
bestScoreDisplay.textContent = bestScore;
createParticles();

// Event Listeners
btnStart.addEventListener('click', startGame);
btnRestart.addEventListener('click', startGame);
btnMenu.addEventListener('click', showMenu);

difficultyButtons.forEach(btn => {
    btn.addEventListener('click', function() {
        difficultyButtons.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        difficulty = this.dataset.difficulty;
    });
});

// Functions
function createParticles() {
    const particlesContainer = document.getElementById('particles');
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 3 + 's';
        particle.style.animationDuration = (Math.random() * 2 + 2) + 's';
        particlesContainer.appendChild(particle);
    }
}

function startGame() {
    // Reset game state
    score = 0;
    timeLeft = difficulty === 'easy' ? 30 : difficulty === 'medium' ? 25 : 20;
    totalAttempts = 0;
    correctAttempts = 0;
    combo = 0;
    maxCombo = 0;
    
    // Update UI
    scoreDisplay.textContent = score;
    timerDisplay.textContent = timeLeft;
    comboIndicator.querySelector('.combo-text').textContent = '';
    
    // Show play screen
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    playScreen.classList.remove('hidden');
    
    // Start timer
    startTimer();
    
    // Generate first question
    generateQuestion();
}

function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    
    timerInterval = setInterval(() => {
        timeLeft--;
        timerDisplay.textContent = timeLeft;
        
        // Warning animation when time is low
        if (timeLeft <= 5) {
            timerDisplay.parentElement.style.animation = 'wrongShake 0.5s ease';
            setTimeout(() => {
                timerDisplay.parentElement.style.animation = '';
            }, 500);
        }
        
        if (timeLeft <= 0) {
            endGame();
        }
    }, 1000);
}

function generateQuestion() {
    const colorNames = Object.keys(colors);
    
    // Get number of options based on difficulty
    const numOptions = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 6 : 8;
    
    // Select random color name for the question
    currentColorName = colorNames[Math.floor(Math.random() * colorNames.length)];
    
    // 50% chance the text color matches the word, 50% chance it doesn't (makes it trickier!)
    const shouldMatch = Math.random() > 0.3;
    const displayColorName = shouldMatch ? currentColorName : colorNames[Math.floor(Math.random() * colorNames.length)];
    
    // Set the word and its color
    colorWord.textContent = currentColorName;
    colorWord.style.color = colors[displayColorName];
    
    // Store the correct answer (the actual color of the text, not the word)
    currentColorValue = colors[currentColorName];
    
    // Generate options
    const selectedColors = [currentColorName];
    while (selectedColors.length < numOptions) {
        const randomColor = colorNames[Math.floor(Math.random() * colorNames.length)];
        if (!selectedColors.includes(randomColor)) {
            selectedColors.push(randomColor);
        }
    }
    
    // Shuffle options
    selectedColors.sort(() => Math.random() - 0.5);
    
    // Create option buttons
    optionsGrid.innerHTML = '';
    optionsGrid.style.gridTemplateColumns = difficulty === 'easy' ? 'repeat(2, 1fr)' : 
                                            difficulty === 'medium' ? 'repeat(3, 1fr)' : 
                                            'repeat(4, 1fr)';
    
    selectedColors.forEach(colorName => {
        const option = document.createElement('button');
        option.className = 'color-option';
        option.style.backgroundColor = colors[colorName];
        option.style.color = getContrastColor(colors[colorName]);
        option.textContent = colorName;
        option.addEventListener('click', () => checkAnswer(colorName, option));
        optionsGrid.appendChild(option);
    });
}

function getContrastColor(hexColor) {
    // Convert hex to RGB
    const r = parseInt(hexColor.substr(1, 2), 16);
    const g = parseInt(hexColor.substr(3, 2), 16);
    const b = parseInt(hexColor.substr(5, 2), 16);
    
    // Calculate brightness
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    
    return brightness > 128 ? '#000000' : '#ffffff';
}

function checkAnswer(selectedColor, optionElement) {
    totalAttempts++;
    
    if (selectedColor === currentColorName) {
        // Correct answer!
        correctAttempts++;
        combo++;
        maxCombo = Math.max(maxCombo, combo);
        
        const points = difficulty === 'easy' ? 10 : difficulty === 'medium' ? 15 : 20;
        const comboBonus = combo > 1 ? Math.floor(combo / 2) * 5 : 0;
        score += points + comboBonus;
        
        scoreDisplay.textContent = score;
        optionElement.classList.add('correct-answer');
        
        // Show combo indicator
        if (combo > 1) {
            const comboText = comboIndicator.querySelector('.combo-text');
            comboText.textContent = `🔥 ${combo}x COMBO! +${comboBonus}`;
            setTimeout(() => {
                comboText.textContent = '';
            }, 1500);
        }
        
        // Add bonus time for correct answer
        if (difficulty === 'hard') {
            timeLeft += 1;
            timerDisplay.textContent = timeLeft;
        }
        
        // Generate next question after brief delay
        setTimeout(generateQuestion, 300);
    } else {
        // Wrong answer
        combo = 0;
        optionElement.classList.add('wrong-answer');
        
        // Penalize time on wrong answer
        if (difficulty !== 'easy') {
            timeLeft = Math.max(0, timeLeft - 2);
            timerDisplay.textContent = timeLeft;
        }
        
        setTimeout(() => {
            optionElement.classList.remove('wrong-answer');
        }, 500);
    }
}

function endGame() {
    clearInterval(timerInterval);
    
    // Calculate stats
    const accuracy = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;
    
    // Update best score
    if (score > bestScore) {
        bestScore = score;
        localStorage.setItem('bestScore', bestScore);
        bestScoreDisplay.textContent = bestScore;
    }
    
    // Update game over screen
    finalScoreDisplay.textContent = score;
    accuracyDisplay.textContent = accuracy;
    maxComboDisplay.textContent = maxCombo;
    
    // Show game over screen
    playScreen.classList.add('hidden');
    gameOverScreen.classList.remove('hidden');
}

function showMenu() {
    gameOverScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !playScreen.classList.contains('hidden')) {
        e.preventDefault();
    }
});
