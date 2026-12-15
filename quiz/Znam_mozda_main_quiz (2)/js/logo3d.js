// Zlatni 3D upitnik od ravnih ploha (bez zaobljenja): ravna prednja i stražnja strana + bočne stijenke: ravna prednja i stražnja strana + neprekinute bočne stijenke
// (nema slojeva, pa se ni u bočnom pogledu ništa ne vidi kroz razmake)
(function () {
    const stage = document.getElementById("mark-stage");
    const mark = document.getElementById("mark");
    if (!stage || !mark) return;

    // Obris upitnika: samo ravne linije (razlomci širine i visine); mora odgovarati datoteci mark-flat.svg
    const OUTLINE = [[[0, 0.2581], [0.12, 0.1032], [0.32, 0.0], [0.68, 0.0], [0.88, 0.1032], [1, 0.271], [1, 0.4], [0.88, 0.5419], [0.66, 0.6129], [0.66, 0.7484], [0.36, 0.7484], [0.36, 0.5161], [0.58, 0.4258], [0.7, 0.3484], [0.7, 0.2839], [0.62, 0.2065], [0.38, 0.2065], [0.3, 0.2581], [0.3, 0.4258], [0, 0.4258]], [[0.33, 0.8645], [0.42, 0.8129], [0.58, 0.8129], [0.67, 0.8645], [0.67, 0.9484], [0.58, 1.0], [0.42, 1.0], [0.33, 0.9484]]];
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function makeFace(z) {
        const img = document.createElement("img");
        img.src = "mark-flat.svg";
        img.alt = "";
        img.draggable = false;
        img.className = "mark-face";
        img.style.transform = "translateZ(" + z.toFixed(2) + "px)";
        return img;
    }

    function build() {
        const W = stage.offsetWidth, H = stage.offsetHeight;
        const depth = W * 0.3;
        mark.textContent = "";
        mark.appendChild(makeFace(-depth / 2));
        OUTLINE.forEach(function (poly) {
            for (let i = 0; i < poly.length; i++) {
                const a = poly[i], b = poly[(i + 1) % poly.length];
                const x1 = a[0] * W, y1 = a[1] * H, x2 = b[0] * W, y2 = b[1] * H;
                const dx = x2 - x1, dy = y2 - y1;
                const len = Math.hypot(dx, dy);
                if (len < 0.01) continue;
                const ang = Math.atan2(dy, dx);
                const k = 0.78 + 0.2 * Math.abs(Math.sin(ang * 2)); // svaka ravna stijenka malo drugačije osvijetljena
                const wall = document.createElement("div");
                wall.className = "mark-wall";
                wall.style.width = (len + 1).toFixed(2) + "px";
                wall.style.height = depth.toFixed(2) + "px";
                wall.style.background = "rgb(" + Math.round(244 * k) + "," + Math.round(196 * k) + "," + Math.round(62 * k) + ")";
                wall.style.transform = "translate3d(" + x1.toFixed(2) + "px," + y1.toFixed(2) + "px," + (-depth / 2).toFixed(2) +
                    "px) rotateZ(" + ang.toFixed(5) + "rad) rotateX(90deg)";
                mark.appendChild(wall);
            }
        });
        mark.appendChild(makeFace(depth / 2));
    }
    build();
    let resizeTimer;
    window.addEventListener("resize", function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(build, 150);
    });

    // Rotacija: sam se vrti od otvaranja stranice, a povlačenjem ga korisnik preuzima
    const AUTO = reduceMotion ? 0 : 0.7;   // stupnjeva po okviru (60 fps)
    let rotX = -8, rotY = 0;
    let velX = 0, velY = AUTO;
    let dragging = false;
    let lastX = 0, lastY = 0, lastT = performance.now();

    function render() {
        mark.style.transform = "rotateX(" + rotX.toFixed(2) + "deg) rotateY(" + rotY.toFixed(2) + "deg)";
    }

    stage.addEventListener("pointerdown", function (e) {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        velX = velY = 0;
        stage.setPointerCapture(e.pointerId);
        stage.classList.add("grabbing");
    });

    stage.addEventListener("pointermove", function (e) {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        velY = dx * 0.6;
        velX = -dy * 0.6;
        rotY += velY;
        rotX = Math.max(-80, Math.min(80, rotX + velX));
    });

    function release() {
        dragging = false;
        stage.classList.remove("grabbing");
    }
    stage.addEventListener("pointerup", release);
    stage.addEventListener("pointercancel", release);

    function frame(now) {
        const k = Math.min(3, (now - lastT) / 16.67);
        lastT = now;
        if (!dragging) {
            rotY += velY * k;
            rotX = Math.max(-80, Math.min(80, rotX + velX * k));
            // Inercija se glatko smiruje u polaganu vrtnju; nagib se vraća na početni
            velY += (AUTO - velY) * 0.03 * k;
            velX *= Math.pow(0.95, k);
            rotX += (-8 - rotX) * 0.02 * k;
        }
        render();
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
