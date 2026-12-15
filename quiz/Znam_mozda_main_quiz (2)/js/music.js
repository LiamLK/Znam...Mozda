// Izbornik glazbe: ikona gore desno na svim stranicama. Popis pjesama je u glazba/popis.js.
// Stanje (pjesma, pozicija, glasnoća, pauza) pamti se između stranica.
(function () {
    const LIST = (window.PJESME || []).filter(function (p) { return p && p.datoteka; });
    const KEY = "znamMozda.glazba";

    // Tajna pjesma (tajna: true u popisu) je zaključana dok se ne pronađe svih 6 skrivenih nota na početnoj
    const UNLOCK_KEY = "znamMozda.tajna";
    function isUnlocked() { try { return localStorage.getItem(UNLOCK_KEY) === "1"; } catch (e) { return false; } }
    let unlocked = isUnlocked();
    function ok(i) { return !LIST[i].tajna || unlocked; }

    function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
    const state = Object.assign({ index: -1, time: 0, volume: 0.5, playing: true, shuffle: true }, load());
    function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

    // ----- Sučelje -----
    const root = document.createElement("div");
    root.className = "music";
    root.innerHTML =
        '<button type="button" class="music-btn" aria-label="Glazba" aria-expanded="false" aria-haspopup="true">' +
        '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M9 18V6l11-2v12.2a3 3 0 1 1-2-2.8V7.3L11 8.6V18a3 3 0 1 1-2-2.8z"/></svg></button>' +
        '<div class="music-menu" role="menu">' +
        '<div class="music-title">Glazba</div>' +
        '<div class="music-now" aria-live="polite"></div>' +
        '<div class="music-controls">' +
        '<button type="button" class="music-play" aria-label="Pokreni ili pauziraj">▶</button>' +
        '<button type="button" class="music-shuffle" aria-label="Nasumičan redoslijed" aria-pressed="true">🔀</button>' +
        '</div>' +
        '<ul class="music-list"></ul>' +
        '</div>';
    document.body.appendChild(root);

    const btn = root.querySelector(".music-btn");
    const now = root.querySelector(".music-now");
    const playBtn = root.querySelector(".music-play");
    const shuffleBtn = root.querySelector(".music-shuffle");
    const listEl = root.querySelector(".music-list");

    // ----- Zvuk -----
    const audio = new Audio();
    audio.preload = "auto";
    audio.volume = 0.5;
    let waitingForGesture = false;

    function render() {
        const cur = LIST[state.index];
        now.textContent = LIST.length ? (cur ? cur.naslov : "") : "Pjesme stižu uskoro.";
        playBtn.textContent = state.playing && !audio.paused ? "⏸" : "▶";
        root.classList.toggle("is-playing", state.playing && !audio.paused);
        shuffleBtn.setAttribute("aria-pressed", String(state.shuffle));
        shuffleBtn.classList.toggle("on", state.shuffle);
        listEl.querySelectorAll("button").forEach(function (b, i) {
            b.classList.toggle("active", i === state.index);
        });
        root.querySelectorAll(".music-controls button").forEach(function (el) { el.disabled = !LIST.length; });
    }

    function buildList() {
        listEl.innerHTML = "";
        LIST.forEach(function (p, i) {
            const li = document.createElement("li");
            const b = document.createElement("button");
            b.type = "button";
            if (ok(i)) {
                b.textContent = p.naslov;
                b.addEventListener("click", function () { state.playing = true; setTrack(i, 0); });
            } else {
                b.textContent = "🔒 Pronađi me!";
                b.className = "locked";
                b.disabled = true;
                b.setAttribute("aria-label", "Zaključana tajna pjesma: Pronađi me!");
            }
            li.appendChild(b);
            listEl.appendChild(li);
        });
    }
    buildList();

    function randomOther() {
        const pool = [];
        LIST.forEach(function (p, i) { if (ok(i) && i !== state.index) pool.push(i); });
        if (!pool.length) {
            for (let i = 0; i < LIST.length; i++) if (ok(i)) return i;
            return 0;
        }
        return pool[Math.floor(Math.random() * pool.length)];
    }
    function nextIndex(dir) {
        if (state.shuffle) return randomOther();
        let i = state.index;
        for (let n = 0; n < LIST.length; n++) {
            i = (i + dir + LIST.length) % LIST.length;
            if (ok(i)) return i;
        }
        return state.index;
    }

    function tryPlay() {
        if (!state.playing || !LIST.length) { render(); return; }
        const p = audio.play();
        if (p && p.catch) {
            p.catch(function () { waitForGesture(); });
        }
    }

    // Preglednici ne dopuštaju zvuk prije prvog klika/dodira: čekamo prvu interakciju
    function waitForGesture() {
        if (waitingForGesture) return;
        waitingForGesture = true;
        function go() {
            waitingForGesture = false;
            ["pointerdown", "keydown", "touchstart"].forEach(function (t) { document.removeEventListener(t, go, true); });
            tryPlay();
        }
        ["pointerdown", "keydown", "touchstart"].forEach(function (t) { document.addEventListener(t, go, true); });
    }

    function setTrack(i, time) {
        if (!LIST.length || !ok(i)) return;
        state.index = i;
        state.time = time || 0;
        audio.src = LIST[i].datoteka;
        if (state.time > 0) {
            audio.addEventListener("loadedmetadata", function seek() {
                audio.removeEventListener("loadedmetadata", seek);
                try { audio.currentTime = state.time; } catch (e) {}
            });
        }
        save();
        tryPlay();
        render();
    }

    audio.addEventListener("play", render);
    audio.addEventListener("pause", render);
    audio.addEventListener("ended", function () { setTrack(nextIndex(1), 0); });
    audio.addEventListener("error", function () {
        // Datoteka se ne može učitati: preskoči na sljedeću (ako ih ima više)
        if (LIST.length > 1) setTrack(nextIndex(1), 0);
    });
    let lastSave = 0;
    audio.addEventListener("timeupdate", function () {
        if (Date.now() - lastSave > 1000) { lastSave = Date.now(); state.time = audio.currentTime; save(); }
    });
    window.addEventListener("pagehide", function () { state.time = audio.currentTime || 0; save(); });

    // ----- Upravljanje -----
    playBtn.addEventListener("click", function () {
        if (audio.paused) { state.playing = true; if (!audio.src) setTrack(state.index >= 0 ? state.index : randomOther(), 0); else tryPlay(); }
        else { state.playing = false; audio.pause(); }
        save(); render();
    });
    shuffleBtn.addEventListener("click", function () { state.shuffle = !state.shuffle; save(); render(); });

    // Izbornik: iznad ikone se otvara mišem (CSS), a dodirom/klikom i tipkovnicom
    function setOpen(open) {
        root.classList.toggle("open", open);
        btn.setAttribute("aria-expanded", String(open));
    }
    btn.addEventListener("click", function () { setOpen(!root.classList.contains("open")); });
    document.addEventListener("pointerdown", function (e) { if (!root.contains(e.target)) setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });

    // ----- Otključavanje tajne pjesme -----
    function unlock(playNow) {
        unlocked = true;
        buildList();
        const secret = LIST.findIndex(function (p) { return p.tajna; });
        if (playNow && secret >= 0) { state.playing = true; setTrack(secret, 0); }
        render();
    }
    window.addEventListener("tajna-otkljucana", function () { unlock(true); });
    window.addEventListener("storage", function (e) { if (e.key === UNLOCK_KEY && isUnlocked() && !unlocked) unlock(false); });

    // ----- Početak -----
    if (LIST.length) {
        const i = state.index >= 0 && state.index < LIST.length && ok(state.index) ? state.index : randomOther();
        setTrack(i, state.index === i ? state.time : 0);   // nastavlja gdje je stala na prethodnoj stranici
    }
    render();
})();
