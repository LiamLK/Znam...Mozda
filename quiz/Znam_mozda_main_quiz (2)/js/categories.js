// Kategorije: bijeli okvir se spusti pri prelasku mišem i otkrije žuti opis;
// okvir se može povlačiti prema dolje da se vidi cijeli tekst.
(function () {
    const cards = document.querySelectorAll(".cat-slide");
    if (!cards.length) return;

    const REST = 85;       // početni pomak okvira (px)
    const PAD = 34;        // gornji + donji razmak unutar žutog polja
    const DRAG_MIN = 5;    // koliko piksela se mora pomaknuti da se računa kao povlačenje

    cards.forEach(function (card) {
        const front = card.querySelector(".cat-front");
        const desc = card.querySelector(".cat-desc p");
        const grip = card.querySelector(".cat-grip");
        let slide = 0;
        let dragging = false;
        let moved = false;
        let startY = 0;
        let startSlide = 0;
        let ptype = "mouse";
        let holdOpen = false;   // miš pušten izvan kartice nakon povlačenja

        function hit(el, e) {
            const r = el.getBoundingClientRect();
            return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        }
        function inside(e) {
            return hit(front, e) || hit(card.querySelector(".cat-desc"), e);
        }

        function maxSlide() {
            return Math.max(REST, Math.ceil(desc.scrollHeight) + PAD);
        }
        function apply(v) {
            slide = Math.max(0, Math.min(v, maxSlide()));
            card.style.setProperty("--slide", slide + "px");
        }
        function open() {
            card.classList.add("is-open");
            if (slide < REST) apply(REST);
        }
        function close() {
            card.classList.remove("is-open");
            apply(0);
        }

        // Miš: prelazak preko kartice
        card.addEventListener("pointerenter", function (e) {
            if (e.pointerType === "mouse") open();
        });
        card.addEventListener("pointerleave", function (e) {
            if (e.pointerType === "mouse" && !dragging && !holdOpen) close();
        });

        // Tipkovnica: fokus otvara, izlazak zatvara
        [front, card.querySelector(".cat-desc")].forEach(function (el) {
            el.addEventListener("focus", function () {
                if (el.matches(":focus-visible")) open();
            });
            el.addEventListener("blur", function () {
                setTimeout(function () {
                    if (!card.matches(":hover") && !card.contains(document.activeElement)) close();
                }, 0);
            });
        });
        card.querySelector(".cat-desc").addEventListener("dragstart", function (e) { e.preventDefault(); });

        // Povlačenje
        function onDown(e) {
            if (e.pointerType === "mouse" && e.button !== 0) return;
            ptype = e.pointerType;
            // dodir: povlači se samo ručka, ostalo je dodir/klik
            if (ptype === "touch" && !e.target.closest(".cat-grip")) { moved = false; return; }
            dragging = true;
            moved = false;
            startY = e.clientY;
            startSlide = slide;
            card.classList.add("dragging");
            try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
        }
        function onMove(e) {
            if (!dragging) return;
            const dy = e.clientY - startY;
            if (Math.abs(dy) > DRAG_MIN) moved = true;
            if (moved) {
                card.classList.add("is-open");
                apply(startSlide + dy);
            }
        }
        function onUp(e) {
            if (!dragging) return;
            dragging = false;
            card.classList.remove("dragging");
            try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (err) {}
            if (ptype === "mouse" && !inside(e)) {
                // Miš pušten izvan kartice (povučeno dalje od kraja): ostaje otvoreno
                // dok se miš ne pomakne, a onda se vrati u normalu.
                holdOpen = true;
                const check = function (ev) {
                    document.removeEventListener("pointermove", check);
                    holdOpen = false;
                    if (!inside(ev) && !dragging) close();
                };
                document.addEventListener("pointermove", check);
            }
        }
        front.addEventListener("pointerdown", onDown);
        front.addEventListener("pointermove", onMove);
        front.addEventListener("pointerup", onUp);
        front.addEventListener("pointercancel", onUp);
        front.addEventListener("dragstart", function (e) { e.preventDefault(); });

        // Klik: nakon povlačenja ne otvaraj stranicu; na dodiru prvi dodir otvara opis
        front.addEventListener("click", function (e) {
            if (moved) { e.preventDefault(); moved = false; return; }
            if (ptype === "touch" && !card.classList.contains("is-open")) {
                e.preventDefault();
                open();
            }
        });

        // Dodir izvan kartice zatvara otvorene kartice
        document.addEventListener("pointerdown", function (e) {
            if (e.pointerType === "touch" && !card.contains(e.target)) close();
        });

        window.addEventListener("resize", function () {
            if (card.classList.contains("is-open")) apply(slide);
        });
    });
})();
