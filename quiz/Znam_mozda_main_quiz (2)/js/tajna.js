// Skrivene note na početnoj stranici: kad se pronađe svih 6, otključava se tajna pjesma u izborniku glazbe
(function () {
    const UNLOCK_KEY = "znamMozda.tajna";
    const FOUND_KEY = "znamMozda.noteNadjene";
    const UKUPNO = 6;

    function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    if (get(UNLOCK_KEY) === "1") return;   // već otključano: note se više ne prikazuju

    // Mjesta: roditelj, položaj (%), znak note
    const NOTE = [
        ["hero", "5%", "9%", "♪"],
        ["hero", "88%", "80%", "♫"],
        ["hero", "7%", "88%", "♬"],
        ["main", "2%", "4%", "♫"],
        ["main", "93%", "62%", "♪"],
        ["footer", "10%", "30%", "♬"]
    ];
    const parents = {
        hero: document.querySelector(".hero"),
        main: document.getElementById("kategorije"),
        footer: document.querySelector("footer")
    };

    let found = [];
    try { found = JSON.parse(get(FOUND_KEY)) || []; } catch (e) { found = []; }

    const toast = document.createElement("div");
    toast.className = "tajna-toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
    let toastTimer;
    function say(text) {
        toast.textContent = text;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2600);
    }

    NOTE.forEach(function (n, i) {
        const parent = parents[n[0]];
        if (!parent) return;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "tajna-nota tajna-" + n[0];
        b.textContent = n[3];
        b.style.left = n[1];
        b.style.top = n[2];
        b.style.animationDelay = (i * 0.4) + "s";
        b.setAttribute("aria-label", "Skrivena nota");
        if (found.indexOf(i) >= 0) b.classList.add("nadjena");
        b.addEventListener("click", function () {
            if (found.indexOf(i) >= 0) return;
            found.push(i);
            set(FOUND_KEY, JSON.stringify(found));
            b.classList.add("nadjena");
            if (found.length >= UKUPNO) {
                set(UNLOCK_KEY, "1");
                say("🎵 Otključana tajna pjesma!");
                window.dispatchEvent(new Event("tajna-otkljucana"));
                setTimeout(function () { document.querySelectorAll(".tajna-nota").forEach(function (el) { el.remove(); }); }, 1500);
            } else {
                say("Nota " + found.length + " / " + UKUPNO);
            }
        });
        parent.appendChild(b);
    });
})();
