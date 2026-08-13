const gameArea =
    document.getElementById("gameArea");

const startScreen =
    document.getElementById("startScreen");

const waitingScreen =
    document.getElementById("waitingScreen");

const commandScreen =
    document.getElementById("commandScreen");

const command =
    document.getElementById("command");

const feedback =
    document.getElementById("feedback");

const feedbackText =
    document.getElementById("feedbackText");

const startBtn =
    document.getElementById("startBtn");

const restartBtn =
    document.getElementById("restartBtn");

const result =
    document.getElementById("result");


const scoreDisplay =
    document.getElementById("score");

const accuracyDisplay =
    document.getElementById("accuracy");

const hitsDisplay =
    document.getElementById("hits");

const missesDisplay =
    document.getElementById("misses");

const comboDisplay =
    document.getElementById("combo");

const bestScoreDisplay =
    document.getElementById("bestScore");


const finalScore =
    document.getElementById("finalScore");

const resultScore =
    document.getElementById("resultScore");

const resultAccuracy =
    document.getElementById("resultAccuracy");

const resultCombo =
    document.getElementById("resultCombo");


const durationSelect =
    document.getElementById("duration");

const difficultySelect =
    document.getElementById("difficulty");

const keyModeSelect =
    document.getElementById("keyMode");


/* =========================
   VARIABLES
========================= */

let score = 0;

let hits = 0;

let misses = 0;

let combo = 0;

let bestCombo = 0;

let timeLeft = 60;

let gameRunning = false;

let waitingForCommand = false;

let currentCommand = null;

let commandStartTime = 0;

let timerInterval = null;

let commandTimeout = null;

let audioContext = null;


let bestScore =
    Number(
        localStorage.getItem(
            "movementLabBestScore"
        )
    ) || 0;


bestScoreDisplay.textContent =
    bestScore;


/* =========================
   SOUND
========================= */

function playSound(
    frequency,
    duration
) {

    if (!audioContext) {

        audioContext =
            new (
                window.AudioContext ||
                window.webkitAudioContext
            )();

    }


    if (
        audioContext.state ===
        "suspended"
    ) {

        audioContext.resume();

    }


    const oscillator =
        audioContext.createOscillator();

    const gain =
        audioContext.createGain();


    oscillator.type = "sine";


    oscillator.frequency.setValueAtTime(
        frequency,
        audioContext.currentTime
    );


    gain.gain.setValueAtTime(
        0.07,
        audioContext.currentTime
    );


    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime +
        duration
    );


    oscillator.connect(gain);

    gain.connect(
        audioContext.destination
    );


    oscillator.start();

    oscillator.stop(
        audioContext.currentTime +
        duration
    );

}


/* =========================
   START GAME
========================= */

function startGame() {

    clearInterval(
        timerInterval
    );

    clearTimeout(
        commandTimeout
    );


    score = 0;

    hits = 0;

    misses = 0;

    combo = 0;

    bestCombo = 0;


    timeLeft =
        Number(
            durationSelect.value
        );


    gameRunning = true;


    result.classList.add(
        "hidden"
    );


    startScreen.classList.add(
        "hidden"
    );


    waitingScreen.classList.remove(
        "hidden"
    );


    commandScreen.classList.add(
        "hidden"
    );


    updateStats();


    timerInterval =
        setInterval(() => {

            timeLeft--;

            if (
                timeLeft <= 0
            ) {

                endGame();

            }

        }, 1000);


    nextCommand();

}


/* =========================
   NEXT COMMAND
========================= */

function nextCommand() {

    if (!gameRunning) {
        return;
    }


    waitingForCommand = false;


    commandScreen.classList.add(
        "hidden"
    );


    waitingScreen.classList.remove(
        "hidden"
    );


    let delayMin = 350;

    let delayMax = 900;


    if (
        difficultySelect.value ===
        "fast"
    ) {

        delayMin = 200;

        delayMax = 600;

    }


    if (
        difficultySelect.value ===
        "insane"
    ) {

        delayMin = 100;

        delayMax = 350;

    }


    const delay =
        Math.random() *
        (delayMax - delayMin) +
        delayMin;


    commandTimeout =
        setTimeout(
            showCommand,
            delay
        );

}


/* =========================
   SHOW COMMAND
========================= */

function showCommand() {

    if (!gameRunning) {
        return;
    }


    const mode =
        keyModeSelect.value;


    let keys;


    if (mode === "ad") {

        keys = [
            "A",
            "D"
        ];

    } else {

        keys = [
            "W",
            "A",
            "S",
            "D"
        ];

    }


    currentCommand =
        keys[
            Math.floor(
                Math.random() *
                keys.length
            )
        ];


    command.textContent =
        currentCommand;


    waitingScreen.classList.add(
        "hidden"
    );


    commandScreen.classList.remove(
        "hidden"
    );


    waitingForCommand = true;


    commandStartTime =
        performance.now();


    playSound(
        900,
        0.08
    );

}


/* =========================
   KEYBOARD
========================= */

document.addEventListener(
    "keydown",
    function(event) {

        if (!gameRunning) {
            return;
        }


        const key =
            event.key.toUpperCase();


        const allowed =
            [
                "A",
                "D",
                "W",
                "S"
            ];


        if (
            !allowed.includes(key)
        ) {

            return;

        }


        if (!waitingForCommand) {

            return;

        }


        if (
            key ===
            currentCommand
        ) {

            handleCorrectKey();

        } else {

            handleWrongKey();

        }

    }
);


/* =========================
   CORRECT
========================= */

function handleCorrectKey() {

    waitingForCommand = false;


    const reaction =
        performance.now() -
        commandStartTime;


    let points = 100;


    if (reaction < 200) {

        points += 50;

    } else if (
        reaction < 300
    ) {

        points += 30;

    } else if (
        reaction < 450
    ) {

        points += 15;

    }


    if (
        difficultySelect.value ===
        "fast"
    ) {

        points *= 1.2;

    }


    if (
        difficultySelect.value ===
        "insane"
    ) {

        points *= 1.5;

    }


    score +=
        Math.round(points);


    hits++;

    combo++;


    if (
        combo >
        bestCombo
    ) {

        bestCombo =
            combo;

    }


    playSound(
        1100,
        0.07
    );


    showFeedback(
        reaction < 220
            ? "PERFECT"
            : "GOOD"
    );


    updateStats();


    setTimeout(
        nextCommand,
        180
    );

}


/* =========================
   WRONG KEY
========================= */

function handleWrongKey() {

    waitingForCommand = false;


    misses++;

    combo = 0;


    score =
        Math.max(
            0,
            score - 25
        );


    playSound(
        250,
        0.12
    );


    showFeedback(
        "WRONG KEY"
    );


    updateStats();


    setTimeout(
        nextCommand,
        300
    );

}


/* =========================
   MISSED COMMAND
========================= */

function missCommand() {

    if (!waitingForCommand) {
        return;
    }


    waitingForCommand = false;


    misses++;

    combo = 0;


    score =
        Math.max(
            0,
            score - 15
        );


    showFeedback(
        "TOO SLOW"
    );


    updateStats();


    setTimeout(
        nextCommand,
        250
    );

}


/* =========================
   FEEDBACK
========================= */

function showFeedback(
    text
) {

    feedbackText.textContent =
        text;


    feedback.classList.remove(
        "hidden"
    );


    setTimeout(() => {

        feedback.classList.add(
            "hidden"
        );

    }, 220);

}


/* =========================
   STATS
========================= */

function updateStats() {

    scoreDisplay.textContent =
        Math.round(score);


    hitsDisplay.textContent =
        hits;


    missesDisplay.textContent =
        misses;


    comboDisplay.textContent =
        combo;


    const total =
        hits + misses;


    let accuracy = 100;


    if (total > 0) {

        accuracy =
            Math.round(
                (hits / total) *
                100
            );

    }


    accuracyDisplay.textContent =
        `${accuracy}%`;

}


/* =========================
   END GAME
========================= */

function endGame() {

    gameRunning = false;

    waitingForCommand = false;


    clearInterval(
        timerInterval
    );

    clearTimeout(
        commandTimeout
    );


    commandScreen.classList.add(
        "hidden"
    );


    waitingScreen.classList.add(
        "hidden"
    );


    if (
        score >
        bestScore
    ) {

        bestScore =
            Math.round(score);


        localStorage.setItem(
            "movementLabBestScore",
            bestScore
        );


        bestScoreDisplay.textContent =
            bestScore;

    }


    const total =
        hits + misses;


    let accuracy = 100;


    if (total > 0) {

        accuracy =
            Math.round(
                (hits / total) *
                100
            );

    }


    finalScore.textContent =
        Math.round(score);


    resultScore.textContent =
        Math.round(score);


    resultAccuracy.textContent =
        `${accuracy}%`;


    resultCombo.textContent =
        bestCombo;


    result.classList.remove(
        "hidden"
    );

}


/* =========================
   BUTTONS
========================= */

startBtn.addEventListener(
    "click",
    function(event) {

        event.stopPropagation();

        startGame();

    }
);


restartBtn.addEventListener(
    "click",
    function(event) {

        event.stopPropagation();

        startGame();

    }
);


/* =========================
   SPACE
========================= */

document.addEventListener(
    "keydown",
    function(event) {

        if (
            event.code === "Space" &&
            !gameRunning
        ) {

            event.preventDefault();

            startGame();

        }

    }
);


/* =========================
   MENU
========================= */

document
    .querySelectorAll(".menu-btn")
    .forEach(button => {

        button.addEventListener(
            "click",
            () => {

                document
                    .querySelectorAll(
                        ".menu-btn"
                    )
                    .forEach(btn => {

                        btn.classList.remove(
                            "active"
                        );

                    });


                button.classList.add(
                    "active"
                );

            }
        );

    });