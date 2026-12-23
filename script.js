/*
==================================================
PROYECTO: CUENTA ATRÁS OFFICETECH
AUTOR: JAVIER BUELOHA SANI
CARGO: Desarrollador del proyecto
ORGANIZACIÓN: OFFICETECH
AÑO: 2026
Desarrollado con asistencia de IA.
==================================================
*/

const countdownView = document.getElementById("countdown-view");
const countdownGrid = document.getElementById("countdown-grid");
const christmasCard = document.getElementById("card-christmas");
const newYearCard = document.getElementById("card-newyear");
const overlay = document.getElementById("celebration-overlay");
const particles = document.getElementById("celebration-particles");
const celebrationIcon = document.getElementById("celebration-icon");
const celebrationTitle = document.getElementById("celebration-title");
const celebrationYear = document.getElementById("celebration-year");
const celebrationMessage = document.getElementById("celebration-message");
const celebrationClose = document.getElementById("celebration-close");
const fireworksCanvas = document.getElementById("fireworks-canvas");
const fireworksContext = fireworksCanvas.getContext("2d");

const pad = value => String(value).padStart(2, "0");
const dateKey = (kind, year) => `officetech-${kind}-celebrated-${year}`;
const testCelebration = new URLSearchParams(window.location.search).get("celebration");

let currentCelebrationIsTest = false;
let afterChristmas = false;
let finishedAfterNewYear = false;

/* ESTADO DE LOS FUEGOS ARTIFICIALES */

let fireworksAnimation = null;
let fireworksRunning = false;
let lastFrame = 0;
let launchTimer = 0;
let sparks = [];
let flashes = [];

const pick = list => list[Math.floor(Math.random() * list.length)];
const clusterColors = ["#FF4F8B", "#C8FF4A", "#BFE4FF", "#FFD23F", "#FF3B4E", "#B57BFF"];
const bigColors = ["#FFFFFF", "#FFFFFF", "#FFE9C4", "#FFD08A", "#FFB8A8"];

/* AÑO ACTUAL */

document.getElementById("current-year").textContent =
    `© ${new Date().getFullYear()} OFFICETECH`;

/* FECHAS DE LOS EVENTOS */

function getNextChristmas(now) {
    const year = now.getFullYear();
    const christmas = new Date(year, 11, 25, 0, 0, 0);
    return now < christmas ? christmas : new Date(year + 1, 11, 25, 0, 0, 0);
}

function getNextNewYear(now) {
    const year = now.getFullYear();
    const newYear = new Date(year, 0, 1, 0, 0, 0);
    return now < newYear ? newYear : new Date(year + 1, 0, 1, 0, 0, 0);
}

/* CÁLCULO DE LA CUENTA ATRÁS */

function updateTimer(prefix, target) {
    const difference = Math.max(0, target.getTime() - Date.now());
    const totalSeconds = Math.floor(difference / 1000);

    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    document.getElementById(`${prefix}-days`).textContent = pad(days);
    document.getElementById(`${prefix}-hours`).textContent = pad(hours);
    document.getElementById(`${prefix}-minutes`).textContent = pad(minutes);
    document.getElementById(`${prefix}-seconds`).textContent = pad(seconds);
}

/* NIEVE DE NAVIDAD */

function createSnow() {
    particles.replaceChildren();

    const flakes = ["❄", "❅", "❆", "✧", "❉", "·"];

    for (let i = 0; i < 110; i++) {
        const flake = document.createElement("span");

        flake.className = "snowflake";
        flake.textContent = pick(flakes);
        flake.style.setProperty("--left", `${Math.random() * 100}%`);
        flake.style.setProperty("--size", `${10 + Math.random() * 22}px`);
        flake.style.setProperty("--duration", `${6 + Math.random() * 9}s`);
        flake.style.setProperty("--delay", `${-Math.random() * 15}s`);
        flake.style.setProperty("--drift", `${-70 + Math.random() * 140}px`);

        particles.appendChild(flake);
    }
}

/* FUEGOS ARTIFICIALES DE AÑO NUEVO */

function resizeFireworksCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);

    fireworksCanvas.width = Math.round(overlay.clientWidth * ratio);
    fireworksCanvas.height = Math.round(overlay.clientHeight * ratio);
    fireworksContext.setTransform(ratio, 0, 0, ratio, 0, 0);
}

/* big = explosión grande con rayos; si no, racimo de color */
function burst(x, y, big) {
    const scale = Math.min(overlay.clientWidth, overlay.clientHeight) / 750;
    const color = big ? null : pick(clusterColors);
    const amount = big ? 340 : 130;
    const power = (big ? 31 : 12) * scale;

    flashes.push({
        x,
        y,
        radius: (big ? 160 : 105) * scale,
        alpha: 1,
        color: color || "#FFE2B8"
    });

    for (let i = 0; i < amount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const spread = Math.sqrt(Math.random());
        const speed = power * (big ? 0.35 + 0.65 * spread : spread);
        const size = big ? 1.1 + Math.random() * 1.3 : 2 + Math.random() * 2.2;

        sparks.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            decay: 0.007 + Math.random() * 0.008,
            size: size * Math.max(scale, 0.7),
            color: color || pick(bigColors),
            streak: big
        });
    }
}

function animateFireworks(timestamp) {
    if (!fireworksRunning) {
        return;
    }

    const step = lastFrame ? Math.min((timestamp - lastFrame) / 16.67, 3) : 1;
    lastFrame = timestamp;

    const ctx = fireworksContext;
    const width = overlay.clientWidth;
    const height = overlay.clientHeight;

    /* Desvanece lo anterior para dejar estelas */
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = 1;
    ctx.fillStyle = `rgba(0, 0, 0, ${1 - Math.pow(0.76, step)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = "lighter";

    launchTimer -= step;

    if (launchTimer <= 0) {
        burst(width * (0.15 + Math.random() * 0.7), height * (0.15 + Math.random() * 0.4), true);

        const clusters = 1 + Math.floor(Math.random() * 2);

        for (let i = 0; i < clusters; i++) {
            burst(width * (0.08 + Math.random() * 0.84), height * (0.1 + Math.random() * 0.6), false);
        }

        launchTimer = 55 + Math.random() * 30;
    }

    for (let i = flashes.length - 1; i >= 0; i--) {
        const flash = flashes[i];
        const glow = ctx.createRadialGradient(flash.x, flash.y, 0, flash.x, flash.y, flash.radius);

        glow.addColorStop(0, "#FFFFFF");
        glow.addColorStop(0.2, flash.color);
        glow.addColorStop(1, "transparent");

        ctx.globalAlpha = Math.max(flash.alpha, 0) * 0.8;
        ctx.fillStyle = glow;
        ctx.fillRect(flash.x - flash.radius, flash.y - flash.radius, flash.radius * 2, flash.radius * 2);

        flash.alpha -= 0.09 * step;

        if (flash.alpha <= 0) {
            flashes.splice(i, 1);
        }
    }

    ctx.lineCap = "round";

    for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i];
        const oldX = spark.x;
        const oldY = spark.y;
        const drag = Math.pow(0.93, step);

        spark.vx *= drag;
        spark.vy = spark.vy * drag + 0.05 * step;
        spark.x += spark.vx * step;
        spark.y += spark.vy * step;
        spark.alpha -= spark.decay * step;

        if (spark.alpha <= 0) {
            sparks.splice(i, 1);
            continue;
        }

        /* Parpadeo al apagarse */
        if (spark.alpha < 0.55 && Math.random() < 0.35) {
            continue;
        }

        ctx.globalAlpha = Math.min(1, spark.alpha * 1.4);

        if (spark.streak) {
            ctx.strokeStyle = spark.color;
            ctx.lineWidth = spark.size;
            ctx.beginPath();
            ctx.moveTo(oldX, oldY);
            ctx.lineTo(spark.x, spark.y);
            ctx.stroke();
        }

        ctx.fillStyle = spark.color;
        ctx.beginPath();
        ctx.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    fireworksAnimation = requestAnimationFrame(animateFireworks);
}

function createFireworks() {
    stopFireworks();
    particles.replaceChildren();
    resizeFireworksCanvas();

    fireworksRunning = true;
    lastFrame = 0;
    launchTimer = 0;
    fireworksAnimation = requestAnimationFrame(animateFireworks);
}

function stopFireworks() {
    fireworksRunning = false;

    if (fireworksAnimation !== null) {
        cancelAnimationFrame(fireworksAnimation);
        fireworksAnimation = null;
    }

    sparks = [];
    flashes = [];

    fireworksContext.setTransform(1, 0, 0, 1, 0, 0);
    fireworksContext.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
}

window.addEventListener("resize", () => {
    if (fireworksRunning) {
        resizeFireworksCanvas();
    }
});

/* MOSTRAR CELEBRACIÓN */

function showCelebration(type, year, isTest = false) {
    currentCelebrationIsTest = isTest;
    countdownView.hidden = true;
    overlay.hidden = false;
    stopFireworks();

    overlay.classList.remove("christmas-theme", "newyear-theme");
    celebrationYear.hidden = true;
    celebrationYear.textContent = "";

    // El botón solo aparece durante la celebración de Navidad.
    celebrationClose.hidden = type !== "christmas";

    if (type === "christmas") {
        overlay.classList.add("christmas-theme");
        celebrationIcon.innerHTML = `<img src="assets/officetech.webp.png" alt="Christmas">`;
        celebrationTitle.textContent = "¡FELIZ NAVIDAD!";
        celebrationMessage.textContent =
            "Os deseamos alegría, paz y felicidad. Que esta temporada esté llena de momentos inolvidables para todos.";
        celebrationClose.textContent = "CONTINUAR";
        createSnow();
    } else {
        overlay.classList.add("newyear-theme");
        celebrationIcon.innerHTML = `<img src="assets/officetech.webp.png" alt="Christmas">`;
        celebrationTitle.textContent = "¡FELIZ AÑO NUEVO!";
        celebrationYear.textContent = year;
        celebrationYear.hidden = false;
        celebrationMessage.textContent =
            "Comienza un nuevo capítulo. Que este año esté lleno de éxitos, innovación y nuevas oportunidades.";
        createFireworks();
    }

    celebrationClose.dataset.event = type;
    celebrationClose.dataset.year = String(year);
}

/* ALMACENAMIENTO LOCAL */

function wasCelebrated(type, year) {
    try {
        return localStorage.getItem(dateKey(type, year)) === "yes";
    } catch (error) {
        return false;
    }
}

function markCelebrated(type, year) {
    try {
        localStorage.setItem(dateKey(type, year), "yes");
    } catch (error) {
        console.warn("El almacenamiento local no está disponible.");
    }
}

/* LÓGICA PRINCIPAL DE LAS CUENTAS ATRÁS */

function renderCountdowns() {
    if (finishedAfterNewYear) {
        return;
    }

    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const day = now.getDate();

    // Celebración de Navidad: 25 de diciembre.
    if (month === 11 && day === 25 && !wasCelebrated("christmas", year)) {
        showCelebration("christmas", year);
        return;
    }

    // Navidad permanece oculta después de su celebración.
    const christmasIsOver = afterChristmas || (month === 11 && day >= 25);

    if (christmasIsOver) {
        christmasCard.hidden = true;
        countdownGrid.classList.add("single");
    } else {
        christmasCard.hidden = false;
        countdownGrid.classList.remove("single");
    }

    // Celebración de Año Nuevo: 1 de enero.
    if (month === 0 && day === 1 && !wasCelebrated("newyear", year)) {
        showCelebration("newyear", year);
        return;
    }

    if (month === 0 && day > 1 && !afterChristmas) {
        christmasCard.hidden = false;
        newYearCard.hidden = false;
        countdownGrid.classList.remove("single");
    }

    updateTimer("christmas", getNextChristmas(now));
    updateTimer("newyear", getNextNewYear(now));

    document.getElementById("christmas-message").textContent =
        "¡La cuenta atrás ha comenzado!";
    document.getElementById("newyear-message").textContent =
        "¡Un nuevo comienzo está por llegar!";
}

/* BOTÓN CONTINUAR */

celebrationClose.addEventListener("click", () => {
    const type = celebrationClose.dataset.event;
    const year = Number(celebrationClose.dataset.year);

    if (!currentCelebrationIsTest) {
        markCelebrated(type, year);
    }

    stopFireworks();
    overlay.hidden = true;
    particles.replaceChildren();
    currentCelebrationIsTest = false;

    if (type === "christmas") {
        afterChristmas = true;
        countdownView.hidden = false;
        christmasCard.hidden = true;
        newYearCard.hidden = false;
        countdownGrid.classList.add("single");
        renderCountdowns();
    } else {
        finishedAfterNewYear = true;
        countdownView.hidden = true;
        christmasCard.hidden = true;
        newYearCard.hidden = true;
        countdownGrid.classList.remove("single");
    }
});

/* BOTÓN DE PANTALLA COMPLETA */

document.getElementById("fullscreen-button").addEventListener("click", async () => {
    try {
        if (!document.fullscreenElement) {
            await document.documentElement.requestFullscreen();
        } else {
            await document.exitFullscreen();
        }
    } catch (error) {
        console.warn("La pantalla completa no está disponible en este navegador.", error);
    }
});

/* MODO DE PRUEBA */

if (testCelebration === "christmas") {
    showCelebration("christmas", new Date().getFullYear(), true);
} else if (testCelebration === "newyear") {
    showCelebration("newyear", new Date().getFullYear() + 1, true);
} else {
    renderCountdowns();
}

/* ACTUALIZACIÓN CADA SEGUNDO */

setInterval(() => {
    if (overlay.hidden && !finishedAfterNewYear) {
        renderCountdowns();
    }
}, 1000);
