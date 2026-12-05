// Zajednička logika kviza. Pitanja se učitavaju iz baze preko questions.php
const TIME_LIMIT = 60;      // sekundi po pitanju
const MAX_LIVES = 3;        // Opće znanje
const WIN_TARGET = 25;      // točnih odgovora za pobjedu (Opće znanje)
const POINTS = 100;         // bodova po točnom odgovoru (Opće znanje)

const GENERAL = document.body.dataset.mode === "general";
const CATEGORY = document.body.dataset.category || "";
const $ = function (id) { return document.getElementById(id); };

const screens = { start: $("start-screen"), level: $("level-screen"), quiz: $("quiz-screen"), result: $("result-screen") };
const progress = $("progress"), timerBar = $("timer-bar"), timerText = $("timer-text");
const questionText = $("question-text"), questionImg = $("question-img");
const feedback = $("feedback"), nextBtn = $("next-btn"), loadError = $("load-error");
const answerButtons = document.querySelectorAll(".answer");
const LEVEL_NAMES = { easy: "Easy", medium: "Medium", hard: "Hard" };

let questions = [], level = "easy", current = 0, score = 0, correctCount = 0;
let lives = MAX_LIVES, timeLeft = TIME_LIMIT, timerId = null, locked = false, finished = false;

function show(name) {
    Object.keys(screens).forEach(function (key) {
        if (screens[key]) screens[key].hidden = key !== name;
    });
}

function formatTime(sec) {
    const s = sec % 60;
    return Math.floor(sec / 60) + ":" + (s < 10 ? "0" : "") + s;
}

function updateTimer() {
    timerText.textContent = "Preostalo vrijeme: " + formatTime(timeLeft);
    timerBar.style.width = (timeLeft / TIME_LIMIT * 100) + "%";
    timerBar.classList.toggle("low", timeLeft <= 10);
}

function startTimer() {
    clearInterval(timerId);
    timeLeft = TIME_LIMIT;
    updateTimer();
    timerId = setInterval(function () {
        timeLeft--;
        updateTimer();
        if (timeLeft <= 0) resolveAnswer(-1, true);
    }, 1000);
}

function updateHeader() {
    if (GENERAL) {
        progress.textContent = "❤️".repeat(lives) + "🖤".repeat(MAX_LIVES - lives) + "   Bodovi: " + score;
    } else {
        progress.textContent = "Pitanje " + (current + 1) + " / " + questions.length + " (" + LEVEL_NAMES[level] + ")";
    }
}

function showQuestion() {
    const q = questions[current];
    locked = false;
    updateHeader();
    questionText.textContent = q.question;
    if (q.image) { questionImg.src = q.image; questionImg.hidden = false; } else { questionImg.hidden = true; }
    answerButtons.forEach(function (btn, i) {
        btn.querySelector("span").textContent = q.answers[i] || "";
        btn.classList.remove("correct", "wrong");
        btn.disabled = false;
    });
    feedback.hidden = true;
    nextBtn.hidden = true;
    startTimer();
}

function resolveAnswer(chosen, timedOut) {
    if (locked) return;
    locked = true;
    clearInterval(timerId);
    const q = questions[current];
    const ok = chosen === q.correct;
    answerButtons.forEach(function (btn, i) {
        btn.disabled = true;
        if (i === q.correct) btn.classList.add("correct");
        else if (i === chosen) btn.classList.add("wrong");
    });
    if (ok) {
        score += GENERAL ? POINTS : 1;
        correctCount++;
        feedback.textContent = "Točno!";
        feedback.className = "feedback ok";
    } else {
        lives--;
        feedback.textContent = (timedOut ? "Vrijeme je isteklo! " : "Netočno! ") + "Točan odgovor je: " + q.answers[q.correct];
        feedback.className = "feedback bad";
    }
    feedback.hidden = false;
    updateHeader();

    if (GENERAL) {
        finished = lives <= 0 || correctCount >= WIN_TARGET || current + 1 >= questions.length;
    } else {
        finished = current + 1 >= questions.length;
    }
    nextBtn.textContent = finished ? "Rezultat" : "Dalje";
    nextBtn.hidden = false;
    nextBtn.focus();
}

function showResult() {
    clearInterval(timerId);
    show("result");
    const title = $("result-title");
    if (GENERAL) {
        title.textContent = correctCount >= WIN_TARGET ? "Pobijedio/la si! 🏆" : (lives <= 0 ? "Izgubio/la si!" : "Kviz je završen!");
        $("score").textContent = score;
    } else {
        $("score").textContent = score + " / " + questions.length;
        $("result-level").textContent = LEVEL_NAMES[level];
        saveAttempt();
    }
}

let attemptSaved = false;

function saveAttempt() {
    if (attemptSaved) return;
    attemptSaved = true;
    try {
        fetch("save_attempt.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ category: CATEGORY, difficulty: level, score: score, total: questions.length })
        }).catch(function () {});
    } catch (e) {}
}

function showError(msg) {
    loadError.textContent = msg;
    loadError.hidden = false;
}

function validQuestion(q) {
    return q && typeof q.question === "string" && Array.isArray(q.answers) && q.answers.length === 4 &&
        Number.isInteger(q.correct) && q.correct >= 0 && q.correct < 4;
}

let loading = false;

function begin() {
    if (loading) return;
    loading = true;
    loadError.hidden = true;
    const url = (GENERAL ? "questions.php?mode=general"
        : "questions.php?category=" + encodeURIComponent(CATEGORY) + "&difficulty=" + level) + "&_=" + Date.now();
    fetch(url, { cache: "no-store" })
        .then(function (r) {
            return r.text().then(function (text) {
                let data = null;
                try { data = JSON.parse(text); } catch (e) { data = null; }
                if (!r.ok || data === null) {
                    const err = new Error("load");
                    err.serverMessage = (data && data.error) ? data.error : "";
                    throw err;
                }
                return data;
            });
        })
        .then(function (data) {
            if (!Array.isArray(data) || !data.length) { showError("Za ovaj odabir još nema pitanja u bazi."); return; }
            if (!data.every(validQuestion)) { showError("Pitanja iz baze nisu ispravna."); return; }
            questions = data;
            current = 0; score = 0; correctCount = 0; lives = MAX_LIVES; attemptSaved = false;
            show("quiz");
            showQuestion();
        })
        .catch(function (err) {
            showError(err && err.serverMessage ? err.serverMessage
                : "Pitanja se nisu mogla učitati. Stranicu otvori preko PHP poslužitelja (npr. http://localhost/...), a ne dvoklikom na datoteku, i provjeri vezu s bazom.");
        })
        .then(function () { loading = false; });
}

$("start-btn").addEventListener("click", function () {
    if (GENERAL) begin(); else show("level");
});

document.querySelectorAll(".level-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
        level = btn.dataset.level;
        begin();
    });
});

answerButtons.forEach(function (btn) {
    btn.addEventListener("click", function () { resolveAnswer(Number(btn.dataset.index), false); });
});

nextBtn.addEventListener("click", function () {
    if (finished) { showResult(); return; }
    current++;
    showQuestion();
});

document.addEventListener("touchstart", function () {}, { passive: true });
