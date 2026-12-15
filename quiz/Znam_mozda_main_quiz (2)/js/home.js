// Početna: stranica je zaključana na plavom početnom okviru dok se ne stisne ZAPOČNI.
// Tek tada se pokrene animacija padanja, otključa se skrolanje i pomakne na kategorije.
(function () {
    // Omogućuje :active stanje i na iOS uređajima
    document.addEventListener("touchstart", function () {}, { passive: true });

    const root = document.documentElement;
    const btn = document.querySelector(".start-btn");
    const target = document.getElementById("kategorije");
    const hero = document.querySelector(".hero");
    if (!btn || !target || !hero) { root.classList.remove("scroll-locked"); return; }

    // Uvijek kreni od vrha (bez vraćanja stare pozicije skrolanja i bez #kategorije u adresi)
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    window.scrollTo(0, 0);
    window.addEventListener("pageshow", function (e) {
        if (e.persisted) { root.classList.add("scroll-locked"); window.scrollTo(0, 0); }
    });

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let busy = false;

    btn.addEventListener("click", function (e) {
        e.preventDefault();
        if (busy) return;
        // Otključaj skrolanje
        root.classList.remove("scroll-locked");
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
