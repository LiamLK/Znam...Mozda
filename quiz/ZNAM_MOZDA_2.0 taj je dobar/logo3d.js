// Zlatni 3D upitnik kao pravo puno tijelo: ravna prednja i stražnja strana + neprekinute bočne stijenke
// (nema slojeva, pa se ni u bočnom pogledu ništa ne vidi kroz razmake)
(function () {
    const stage = document.getElementById("mark-stage");
    const mark = document.getElementById("mark");
    if (!stage || !mark) return;

    const OUTLINE = [[[0.4881, 0.8065], [0.4643, 0.8157], [0.4381, 0.8326], [0.4167, 0.8556], [0.4071, 0.8756], [0.4071, 0.8863], [0.4048, 0.8879], [0.4071, 0.9124], [0.4095, 0.914], [0.4143, 0.9293], [0.4333, 0.9524], [0.4571, 0.9693], [0.4738, 0.977], [0.4976, 0.9846], [0.5119, 0.9877], [0.581, 0.9954], [0.5833, 0.9969], [0.5952, 0.9969], [0.5976, 0.9985], [0.6238, 0.9985], [0.6262, 0.9969], [0.6381, 0.9969], [0.6405, 0.9954], [0.6571, 0.9939], [0.6976, 0.98], [0.719, 0.9677], [0.7381, 0.9508], [0.7524, 0.9309], [0.7571, 0.9201], [0.7571, 0.914], [0.7595, 0.9124], [0.7595, 0.8802], [0.7571, 0.8786], [0.7548, 0.8664], [0.7405, 0.8433], [0.7238, 0.828], [0.7, 0.8126], [0.6857, 0.8065], [0.6476, 0.7957], [0.6214, 0.7942], [0.619, 0.7926], [0.6024, 0.7926], [0.6, 0.7942], [0.581, 0.7942], [0.5786, 0.7957], [0.5643, 0.7957], [0.5619, 0.7972], [0.5286, 0.7988]], [[0.4095, 0.0015], [0.4071, 0.0031], [0.3905, 0.0031], [0.3881, 0.0046], [0.3524, 0.0077], [0.3238, 0.0138], [0.3167, 0.0138], [0.2952, 0.0184], [0.2714, 0.0261], [0.2667, 0.0261], [0.2381, 0.0353], [0.2024, 0.0492], [0.1738, 0.063], [0.119, 0.0968], [0.0929, 0.1183], [0.0762, 0.1352], [0.0548, 0.1628], [0.0548, 0.1659], [0.0357, 0.1935], [0.0333, 0.2012], [0.0238, 0.2135], [0.0048, 0.2565], [0.0024, 0.2826], [0.0, 0.2842], [0.0, 0.3088], [0.0024, 0.3103], [0.0048, 0.3318], [0.0143, 0.3502], [0.031, 0.3687], [0.0476, 0.381], [0.069, 0.3917], [0.0976, 0.4009], [0.1214, 0.4055], [0.1333, 0.4055], [0.1357, 0.4071], [0.1667, 0.4071], [0.169, 0.4055], [0.1833, 0.4055], [0.2, 0.4025], [0.2214, 0.3963], [0.2524, 0.381], [0.2857, 0.3533], [0.3, 0.3441], [0.319, 0.3257], [0.331, 0.3041], [0.331, 0.2965], [0.3333, 0.2949], [0.331, 0.2596], [0.3333, 0.2581], [0.3333, 0.2535], [0.3476, 0.2427], [0.3786, 0.232], [0.4024, 0.2273], [0.4357, 0.2258], [0.4381, 0.2243], [0.481, 0.2258], [0.4833, 0.2273], [0.4952, 0.2273], [0.4976, 0.2289], [0.5143, 0.2304], [0.5405, 0.2366], [0.5786, 0.2504], [0.5881, 0.255], [0.6238, 0.2796], [0.6405, 0.2995], [0.6452, 0.3088], [0.6476, 0.3257], [0.65, 0.3272], [0.65, 0.3395], [0.6476, 0.341], [0.6476, 0.3502], [0.6452, 0.3518], [0.6452, 0.3579], [0.6405, 0.3671], [0.6333, 0.3748], [0.6333, 0.3779], [0.619, 0.3917], [0.5976, 0.4071], [0.5548, 0.4209], [0.5143, 0.4301], [0.4952, 0.4316], [0.4929, 0.4332], [0.481, 0.4332], [0.4595, 0.4378], [0.4333, 0.447], [0.3714, 0.4793], [0.3571, 0.4885], [0.3357, 0.51], [0.3262, 0.53], [0.3238, 0.553], [0.3262, 0.5545], [0.3262, 0.5653], [0.3286, 0.5668], [0.331, 0.5868], [0.3357, 0.5975], [0.3381, 0.6175], [0.3429, 0.6283], [0.3452, 0.6482], [0.35, 0.659], [0.35, 0.6682], [0.3524, 0.6697], [0.3524, 0.6774], [0.3548, 0.679], [0.3571, 0.6897], [0.369, 0.7081], [0.3857, 0.7235], [0.4024, 0.7343], [0.4262, 0.745], [0.4643, 0.7542], [0.5048, 0.7558], [0.5071, 0.7542], [0.5214, 0.7542], [0.5452, 0.7496], [0.5548, 0.7496], [0.5571, 0.7481], [0.5976, 0.7435], [0.6286, 0.7343], [0.6452, 0.7266], [0.6643, 0.7143], [0.6762, 0.7035], [0.6881, 0.6882], [0.6952, 0.6728], [0.6952, 0.6651], [0.6976, 0.6636], [0.6976, 0.6406], [0.6952, 0.639], [0.6952, 0.6298], [0.6929, 0.6283], [0.6929, 0.6206], [0.6881, 0.6098], [0.6881, 0.6006], [0.6952, 0.5975], [0.7238, 0.5914], [0.7762, 0.5745], [0.781, 0.5714], [0.8048, 0.5637], [0.819, 0.5561], [0.8262, 0.5545], [0.8595, 0.5376], [0.919, 0.4977], [0.9524, 0.4654], [0.9714, 0.4393], [0.9833, 0.4163], [0.9881, 0.3978], [0.9905, 0.3963], [0.9929, 0.3794], [0.9952, 0.3779], [0.9976, 0.3318], [0.9952, 0.3303], [0.9929, 0.3026], [0.9905, 0.3011], [0.9905, 0.2934], [0.9881, 0.2919], [0.981, 0.2642], [0.9762, 0.2581], [0.9762, 0.2535], [0.9714, 0.2473], [0.9714, 0.2427], [0.9643, 0.2289], [0.9595, 0.2243], [0.9571, 0.2166], [0.9452, 0.2012], [0.9452, 0.1982], [0.9238, 0.1705], [0.8857, 0.1321], [0.8595, 0.1106], [0.8095, 0.0783], [0.7738, 0.0599], [0.7333, 0.043], [0.6857, 0.0276], [0.6262, 0.0138], [0.619, 0.0138], [0.5881, 0.0077], [0.5762, 0.0077], [0.5738, 0.0061], [0.5476, 0.0046], [0.5452, 0.0031], [0.5262, 0.0031], [0.5238, 0.0015], [0.4881, 0.0015], [0.4857, 0.0]]]; // obrisi upitnika (razlomci širine i visine slike)
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function makeFace(z) {
        const img = document.createElement("img");
        img.src = "mark-front.png";
        img.alt = "";
        img.draggable = false;
        img.className = "mark-face";
        img.style.transform = "translateZ(" + z.toFixed(2) + "px)";
        return img;
    }

    function build() {
        const W = stage.offsetWidth, H = stage.offsetHeight;
        const depth = W * 0.24;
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
                const k = 0.94; // ista boja svih stijenki: bez pruga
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
