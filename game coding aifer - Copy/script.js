// ============================
// GAME STATE
// ============================

let board = ["", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let isGameActive = false;

let scoreX = 0;
let scoreO = 0;


// ============================
// WINNING COMBINATIONS
// ============================

const winningCombinations = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],

    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],

    [0, 4, 8],
    [2, 4, 6]
];


// ============================
// AUDIO
// ============================

const audioCtx = new (
    window.AudioContext || window.webkitAudioContext
)();

function playSound(type) {

    if (audioCtx.state === "suspended") {
        audioCtx.resume();      
    }

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    const now = audioCtx.currentTime;


    // START SOUND
    if (type === "start") {

        osc.type = "triangle";

        osc.frequency.setValueAtTime(350, now);
        osc.frequency.exponentialRampToValueAtTime(
            700,
            now + 0.2
        );

        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(
            0.01,
            now + 0.25
        );

        osc.start(now);
        osc.stop(now + 0.25);
    }


    // X SOUND
    else if (type === "clickX") {

        osc.type = "sine";

        osc.frequency.setValueAtTime(
            523.25,
            now
        );

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(
            0.01,
            now + 0.15
        );

        osc.start(now);
        osc.stop(now + 0.15);
    }


    // O SOUND
    else if (type === "clickO") {

        osc.type = "sine";

        osc.frequency.setValueAtTime(
            659.25,
            now
        );

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(
            0.01,
            now + 0.15
        );

        osc.start(now);
        osc.stop(now + 0.15);
    }


    // WIN SOUND
    else if (type === "win") {

        const frequencies = [
            523.25,
            659.25,
            783.99,
            1046.50
        ];

        frequencies.forEach((freq, index) => {

            const noteOsc = audioCtx.createOscillator();
            const noteGain = audioCtx.createGain();

            noteOsc.connect(noteGain);
            noteGain.connect(audioCtx.destination);

            noteOsc.type = "triangle";

            noteOsc.frequency.setValueAtTime(
                freq,
                now + index * 0.08
            );

            noteGain.gain.setValueAtTime(
                0.15,
                now + index * 0.08
            );

            noteGain.gain.exponentialRampToValueAtTime(
                0.01,
                now + index * 0.08 + 0.2
            );

            noteOsc.start(
                now + index * 0.08
            );

            noteOsc.stop(
                now + index * 0.08 + 0.2
            );
        });
    }


    // DRAW SOUND
    else if (type === "draw") {

        osc.type = "sawtooth";

        osc.frequency.setValueAtTime(
            320,
            now
        );

        osc.frequency.linearRampToValueAtTime(
            180,
            now + 0.3
        );

        gain.gain.setValueAtTime(
            0.1,
            now
        );

        gain.gain.exponentialRampToValueAtTime(
            0.01,
            now + 0.3
        );

        osc.start(now);
        osc.stop(now + 0.3);
    }
}


// ============================
// START GAME
// ============================

function startGame() {

    playSound("start");

    document
        .getElementById("startScreen")
        .classList.add("hidden");

    document
        .getElementById("boardContainer")
        .classList.remove("hidden");

    document
        .getElementById("boardContainer")
        .classList.add("pop-in");

    isGameActive = true;

    currentPlayer = "X";

    board = ["", "", "", "", "", "", "", ""];

    clearBoard();

    updateStatusText();
}


// ============================
// HANDLE CELL CLICK
// ============================

function handleCellClick(index) {

    if (
        !isGameActive ||
        board[index] !== ""
    ) {
        return;
    }

    board[index] = currentPlayer;

    const cell =
        document.querySelectorAll(".grid-cell")[index];

    cell.innerText = currentPlayer;

    cell.classList.add("pop-in");


    // X styling
    if (currentPlayer === "X") {

        cell.classList.add("text-pink-600");

        playSound("clickX");
    }


    // O styling
    else {

        cell.classList.add("text-purple-700");

        playSound("clickO");
    }

    checkResult();
}


// ============================
// CHECK RESULT
// ============================

function checkResult() {

    let roundWon = false;
    let winningCombo = [];


    // Check winning combinations
    for (
        let i = 0;
        i < winningCombinations.length;
        i++
    ) {

        const [a, b, c] =
            winningCombinations[i];

        if (
            board[a] &&
            board[a] === board[b] &&
            board[a] === board[c]
        ) {

            roundWon = true;

            winningCombo = [a, b, c];

            break;
        }
    }


    // PLAYER WINS
    if (roundWon) {

        isGameActive = false;

        playSound("win");

        highlightWinningCells(
            winningCombo
        );


        if (currentPlayer === "X") {

            scoreX++;

            document.getElementById(
                "scoreX"
            ).innerText = scoreX;
        }

        else {

            scoreO++;

            document.getElementById(
                "scoreO"
            ).innerText = scoreO;
        }


        const colorClass =
            currentPlayer === "X"
                ? "text-pink-600"
                : "text-purple-700";

        document.getElementById(
            "gameStatus"
        ).innerHTML =
            `🎉 Player <span class="${colorClass} font-bold">${currentPlayer}</span> Wins!`;

        return;
    }


    // DRAW
    if (!board.includes("")) {

        isGameActive = false;

        playSound("draw");

        document.getElementById(
            "gameStatus"
        ).innerHTML =
            `<span class="text-purple-900 font-bold">
                It's a Draw! 🤝
            </span>`;

        return;
    }


    // SWITCH PLAYER
    currentPlayer =
        currentPlayer === "X"
            ? "O"
            : "X";

    updateStatusText(); 
}


// ============================
// HIGHLIGHT WINNING CELLS
// ============================

function highlightWinningCells(combo) {

    const cells =
        document.querySelectorAll(".grid-cell");

    combo.forEach(index => {

        cells[index]
            .classList
            .add("winning-cell");

    });
}


// ============================
// UPDATE STATUS
// ============================

function updateStatusText() {

    const colorClass =
        currentPlayer === "X"
            ? "text-pink-600"
            : "text-purple-700";

    document.getElementById(
        "gameStatus"
    ).innerHTML =
        `Player <span class="${colorClass} font-bold">${currentPlayer}</span>'s turn`;
}


// ============================
// RESET GAME
// ============================

function resetGame() {

    playSound("start");

    board = [
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        ""
    ];

    isGameActive = true;

    currentPlayer = "X";

    updateStatusText();

    clearBoard();
}


// ============================
// CLEAR BOARD
// ============================

function clearBoard() {

    const cells =
        document.querySelectorAll(".grid-cell");

    cells.forEach(cell => {

        cell.innerText = "";

        cell.className =
            "grid-cell aspect-square rounded-2xl text-4xl md:text-5xl font-extrabold flex items-center justify-center cursor-pointer";

    });
}