const angel = document.getElementById('angelCanvas');
const ctx = angel.getContext('2d');
const gameArea = document.getElementById('gameArea');
const scoreDisplay = document.getElementById('score');
const ui = document.getElementById('ui');
const startBtn = document.getElementById('startBtn');
const title = document.getElementById('title');

let isPlaying = false;
let score = 0;
let spawnInterval;
let thorns = [];

let gameHeight = 0;
let gameWidth = 0;
let gap = 0;
let jumpHeight = 0;
let baseFallDuration = 0;

// --- Draw Canvas Angel ---
function drawAngel() {
    const colors = {
        '_': 'transparent',
        'H': '#242122', 
        'L': '#ffc3a0', 
        'D': '#ff9671', 
        'W': '#fce13d', 
        'E': '#f5c71a', 
        'B': '#7bd2fb', 
        'N': '#4bb5f2', 
        'S': '#fefc5a'  
    };

    const pixelMap = [
        "________________________________",
        "_____________________D__________",
        "________________________________",
        "________W_______________________",
        "_______WWW_W____________________",
        "______WWWWWW____________________",
        "______WWWWWWWW__________________",
        "_____WWWWWWWWWW_______HH________",
        "_____WWWWWWWWWWW_____HHHH_______",
        "____WWWWWWWWWWWW____HHHHHH______",
        "____WWWWWWWWWWWW____HHLLLH______",
        "____WWWWWWWWWWWW____HHLHLH______",
        "____WWWWWWWWWWW____HHHHLLLH_____",
        "_____WWWWWWWWWW____HHHHLLD______",
        "______WWWWWWWWW____HHHHHLL______",
        "______WW_WWWWW_____HHHHHHH______",
        "___________WW______HHHHHHHH_____",
        "____________________BHHHHB______",
        "__________________BBBHBBBBB_____",
        "_________________BBBBBBBBBB_____",
        "_______D________BBBBBBNBBBB_____",
        "______DL_______BBBBBBNBBBBB__L__",
        "_____DLL_______BBBBBBNBBBB__S___",
        "____DLL_______BBBBBBNBBBB___SS__",
        "_____D_______BBBBBBNBBBBB____S__",
        "____________BBBBBBNBBBB_________",
        "___________BBBBBBNBBBBB_________",
        "___________BBBBBBBBBBB__________",
        "____________BBBBBBBBB___________",
        "_____________BBBBBB_____________",
        "________________________________",
        "________________________________"
    ];

    for (let y = 0; y < pixelMap.length; y++) {
        const row = pixelMap[y];
        for (let x = 0; x < row.length; x++) {
            const char = row[x];
            if (char !== '_') {
                ctx.fillStyle = colors[char];
                ctx.fillRect(x, y, 1, 1);
            }
        }
    }
}

// Initialize drawing
drawAngel();

// --- Game Logic ---
function updateDimensions() {
    gameHeight = gameArea.clientHeight;
    gameWidth = gameArea.clientWidth;
    gap = gameHeight * 0.28; 
    jumpHeight = gameHeight * 0.12; 
    baseFallDuration = gameHeight / 400; 
}

updateDimensions();
window.addEventListener('resize', updateDimensions);

function startGame() {
    updateDimensions();
    isPlaying = true;
    score = 0;
    scoreDisplay.innerText = score;
    ui.style.display = 'none';

    gsap.killTweensOf(angel);
    gsap.set(angel, { y: gameHeight * 0.4, rotation: 0 });

    thorns.forEach(t => {
        t.top.remove();
        t.bottom.remove();
    });
    thorns = [];
    gsap.killTweensOf(".thorn");

    gsap.ticker.add(gameLoop);
    
    const spawnRate = Math.max(1200, gameWidth * 3);
    spawnInterval = setInterval(spawnThornPair, spawnRate);
    
    fall();
}

function fall() {
    if (!isPlaying) return;
    
    let currentY = gsap.getProperty(angel, "y");
    let distanceToBottom = gameHeight - currentY;
    let duration = distanceToBottom / (gameHeight / baseFallDuration); 

    gsap.to(angel, {
        y: gameHeight,
        rotation: 25, 
        duration: duration,
        ease: "power2.in", 
        onComplete: gameOver
    });
}

function jump() {
    if (!isPlaying) return;
    
    gsap.killTweensOf(angel);

    gsap.to(angel, {
        y: `-=${jumpHeight}`,
        rotation: -25, 
        duration: 0.35,
        ease: "power2.out", 
        onComplete: fall
    });
}

function spawnThornPair() {
    if (!isPlaying) return;

    const minHeight = gameHeight * 0.1;
    const maxTopHeight = gameHeight - gap - minHeight;
    const topHeight = Math.floor(Math.random() * (maxTopHeight - minHeight + 1) + minHeight);

    const topThorn = document.createElement('div');
    topThorn.classList.add('thorn', 'top');
    topThorn.style.height = `${topHeight}px`;
    topThorn.style.top = '0px';
    topThorn.style.left = `${gameWidth}px`; 

    const bottomThorn = document.createElement('div');
    bottomThorn.classList.add('thorn', 'bottom');
    bottomThorn.style.height = `${gameHeight - topHeight - gap}px`;
    bottomThorn.style.bottom = '0px';
    bottomThorn.style.left = `${gameWidth}px`;

    gameArea.appendChild(topThorn);
    gameArea.appendChild(bottomThorn);

    let pair = { top: topThorn, bottom: bottomThorn, passed: false };
    thorns.push(pair);

    const travelDistance = gameWidth + 100;
    const travelDuration = travelDistance / 150; 

    gsap.to([topThorn, bottomThorn], {
        x: -travelDistance, 
        duration: travelDuration,
        ease: "none", 
        onComplete: () => {
            topThorn.remove();
            bottomThorn.remove();
            thorns = thorns.filter(t => t !== pair);
        }
    });
}

function gameLoop() {
    if (!isPlaying) return;

    const angelRect = angel.getBoundingClientRect();
    const gameRect = gameArea.getBoundingClientRect();

    if (angelRect.top <= gameRect.top) {
        gameOver();
        return;
    }

    thorns.forEach(pair => {
        const topRect = pair.top.getBoundingClientRect();
        const bottomRect = pair.bottom.getBoundingClientRect();
        const margin = 4; // Forgiveness margin

        if (
            (angelRect.right - margin > topRect.left && 
             angelRect.left + margin < topRect.right && 
             angelRect.top + margin < topRect.bottom) 
            ||
            (angelRect.right - margin > bottomRect.left && 
             angelRect.left + margin < bottomRect.right && 
             angelRect.bottom - margin > bottomRect.top)
        ) {
            gameOver();
        }

        if (!pair.passed && angelRect.left > topRect.right) {
            pair.passed = true;
            score++;
            scoreDisplay.innerText = score;
        }
    });
}

function gameOver() {
    if (!isPlaying) return;
    isPlaying = false;
    
    gsap.ticker.remove(gameLoop);
    clearInterval(spawnInterval);
    
    gsap.killTweensOf(".thorn"); 
    gsap.killTweensOf(angel);

    gsap.to(angel, { 
        y: gameHeight, 
        rotation: 90, 
        duration: 0.6, 
        ease: "bounce.out" 
    });

    title.innerHTML = "TEMPTATION WON";
    startBtn.innerText = "TRY AGAIN";
    ui.style.display = 'flex';
}

// --- Controls ---
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        if (isPlaying) {
            jump();
        } else if (ui.style.display !== 'none') {
            startGame();
        }
    }
});

gameArea.addEventListener('mousedown', (e) => {
    if (e.target.id === 'startBtn') return;
    
    if (isPlaying) {
        jump();
    } else if (ui.style.display !== 'none') {
        startGame();
    }
});

startBtn.addEventListener('click', startGame);