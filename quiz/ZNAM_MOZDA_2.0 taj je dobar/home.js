// Početna: animacija padanja pri pritisku na ZAPOČNI, zatim pomak na kategorije
(function () {
    // Omogućuje :active stanje i na iOS uređajima
    document.addEventListener("touchstart", function () {}, { passive: true });

    const btn = document.querySelector(".start-btn");
    const target = document.getElementById("kategorije");
    const hero = document.querySelector(".hero");
    if (!btn || !target || !hero) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let busy = false;

    btn.addEventListener("click", function (e) {
        e.preventDefault();
        if (busy) return;
        if (reduceMotion) { target.scrollIntoView(); return; }
        busy = true;
        hero.classList.add("falling");
        // Pomak počinje dok elementi još padaju
        setTimeout(function () { target.scrollIntoView({ behavior: "smooth" }); }, 650);
        // Povratak na početno stanje kad se pomak završi
        setTimeout(function () {
            hero.classList.remove("falling");
            busy = false;
        }, 1900);
    });
})();
