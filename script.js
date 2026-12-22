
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

const dateKey = (kind, year) =>
    `officetech-${kind}-celebrated-${year}`;

const testCelebration =
    new URLSearchParams(window.location.search).get("celebration");

let currentCelebrationIsTest = false;

/*
  CONTROL DEL CICLO DE CELEBRACIONES

  afterChristmas:
  Mantiene oculta la tarjeta de Navidad después de CONTINUAR.

  finishedAfterNewYear:
  Impide que las cuentas atrás vuelvan a aparecer después
  de finalizar la celebración de Año Nuevo.
*/

let afterChristmas = false;
let finishedAfterNewYear = false;

/* ESTADO DE LOS FUEGOS ARTIFICIALES */

let fireworksAnimation = null;
let fireworksRunning = false;
let lastFireworkLaunch = 0;
let nextFireworkDelay = 0;

let rockets = [];
let sparks = [];

const fireworkColors = [
    "#FFD76A",
    "#FFF2B0",
    "#FFFFFF",
    "#FFAD55",
    "#9BD7FF",
    "#FF7777",
    "#85FFD0",
    "#D69BFF"
];

/* AÑO ACTUAL */

document.getElementById("current-year").textContent =
    `© ${new Date().getFullYear()} OFFICETECH`;

/* FECHAS DE LOS EVENTOS */

function getNextChristmas(now) {
    const year = now.getFullYear();
    const christmas = new Date(year, 11, 25, 0, 0, 0);

    if (now < christmas) {
        return christmas;
    }

    return new Date(year + 1, 11, 25, 0, 0, 0);
}

function getNextNewYear(now) {
    const year = now.getFullYear();
    const newYear = new Date(year, 0, 1, 0, 0, 0);

    if (now < newYear) {
        return newYear;
    }

    return new Date(year + 1, 0, 1, 0, 0, 0);
}

/* CÁLCULO DE LA CUENTA ATRÁS */

function updateTimer(prefix, target) {
    const now = new Date();

    const difference = Math.max(
        0,
        target.getTime() - now.getTime()
    );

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
        flake.textContent =
            flakes[Math.floor(Math.random() * flakes.length)];

        flake.style.setProperty(
            "--left",
            `${Math.random() * 100}%`
        );

        flake.style.setProperty(
            "--size",
            `${10 + Math.random() * 22}px`
        );

        flake.style.setProperty(
            "--duration",
            `${6 + Math.random() * 9}s`
        );

        flake.style.setProperty(
            "--delay",
            `${-Math.random() * 15}s`
        );

        flake.style.setProperty(
            "--drift",
            `${-70 + Math.random() * 140}px`
        );

        particles.appendChild(flake);
    }
}

/* FUEGOS ARTIFICIALES DE AÑO NUEVO */

function resizeFireworksCanvas() {
    const rect = overlay.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    fireworksCanvas.width = Math.round(rect.width * pixelRatio);
    fireworksCanvas.height = Math.round(rect.height * pixelRatio);

    fireworksCanvas.style.width = `${rect.width}px`;
    fireworksCanvas.style.height = `${rect.height}px`;

    fireworksContext.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        0,
        0
    );
}

function launchRocket() {
    const width = overlay.clientWidth;
    const height = overlay.clientHeight;

    const startX = width * (0.12 + Math.random() * 0.76);
    const startY = height + 15;

    const targetX = width * (0.15 + Math.random() * 0.70);
    const targetY = height * (0.15 + Math.random() * 0.48);

    const color =
        fireworkColors[
            Math.floor(Math.random() * fireworkColors.length)
        ];

    rockets.push({
        x: startX,
        y: startY,
        startX,
        startY,
        targetX,
        targetY,
        progress: 0,
        speed: 0.009 + Math.random() * 0.004,
        color,
        trail: []
    });
}

function explodeRocket(rocket) {
    const amount = 65 + Math.floor(Math.random() * 35);

    const mainColor = rocket.color;
    const secondaryColor =
        fireworkColors[
            Math.floor(Math.random() * fireworkColors.length)
        ];

    const baseSpeed = 1.5 + Math.random() * 2.2;

    for (let i = 0; i < amount; i++) {
        const angle =
            (Math.PI * 2 * i) / amount +
            (Math.random() - 0.5) * 0.12;

        const speed =
            baseSpeed * (0.55 + Math.random() * 1.1);

        const useSecondary = Math.random() > 0.72;

        sparks.push({
            x: rocket.x,
            y: rocket.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            gravity: 0.025 + Math.random() * 0.025,
            friction: 0.985 + Math.random() * 0.008,
            alpha: 1,
            decay: 0.007 + Math.random() * 0.009,
            size: 1 + Math.random() * 1.8,
            color: useSecondary ? secondaryColor : mainColor,
            trail: [],
            trailLength: 3 + Math.floor(Math.random() * 4)
        });
    }

    for (let i = 0; i < 9; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.5 + Math.random() * 1.5;

        sparks.push({
            x: rocket.x,
            y: rocket.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            gravity: 0.015,
            friction: 0.98,
            alpha: 1,
            decay: 0.025,
            size: 1.5 + Math.random(),
            color: "#FFFFFF",
            trail: [],
            trailLength: 2
        });
    }
}

function drawRocket(rocket) {
    const ctx = fireworksContext;

    rocket.trail.push({
        x: rocket.x,
        y: rocket.y
    });

    if (rocket.trail.length > 9) {
        rocket.trail.shift();
    }

    ctx.save();

    for (let i = 0; i < rocket.trail.length; i++) {
        const point = rocket.trail[i];
        const alpha = (i / rocket.trail.length) * 0.65;

        ctx.beginPath();
        ctx.arc(point.x, point.y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = rocket.color;
        ctx.globalAlpha = alpha;
        ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 15;
    ctx.shadowColor = rocket.color;
    ctx.fillStyle = "#FFFFFF";

    ctx.beginPath();
    ctx.arc(rocket.x, rocket.y, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawSpark(spark) {
    const ctx = fireworksContext;

    spark.trail.push({
        x: spark.x,
        y: spark.y
    });

    if (spark.trail.length > spark.trailLength) {
        spark.trail.shift();
    }

    ctx.save();

    if (spark.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(spark.trail[0].x, spark.trail[0].y);

        for (let i = 1; i < spark.trail.length; i++) {
            ctx.lineTo(
                spark.trail[i].x,
                spark.trail[i].y
            );
        }

        ctx.strokeStyle = spark.color;
        ctx.globalAlpha = spark.alpha * 0.45;
        ctx.lineWidth = spark.size * 0.8;
        ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(
        spark.x,
        spark.y,
        spark.size,
        0,
        Math.PI * 2
    );

    ctx.globalAlpha = spark.alpha;
    ctx.fillStyle = spark.color;
    ctx.shadowBlur = 9;
    ctx.shadowColor = spark.color;
    ctx.fill();

    ctx.restore();
}

function animateFireworks(timestamp) {
    if (!fireworksRunning) {
        return;
    }

    const width = overlay.clientWidth;
    const height = overlay.clientHeight;
    const ctx = fireworksContext;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0, 0, 0, 0.18)";

    ctx.fillRect(
        0,
        0,
        fireworksCanvas.width,
        fireworksCanvas.height
    );

    ctx.restore();

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    ctx.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        0,
        0
    );

    if (timestamp - lastFireworkLaunch > nextFireworkDelay) {
        launchRocket();

        lastFireworkLaunch = timestamp;
        nextFireworkDelay = 650 + Math.random() * 950;
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
        const rocket = rockets[i];

        rocket.progress += rocket.speed;

        const progress = Math.min(rocket.progress, 1);
        const eased = 1 - Math.pow(1 - progress, 1.5);

        rocket.x =
            rocket.startX +
            (rocket.targetX - rocket.startX) * eased;

        rocket.y =
            rocket.startY +
            (rocket.targetY - rocket.startY) * eased;

        drawRocket(rocket);

        if (rocket.progress >= 1) {
            explodeRocket(rocket);
            rockets.splice(i, 1);
        }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
        const spark = sparks[i];

        spark.x += spark.vx;
        spark.y += spark.vy;

        spark.vx *= spark.friction;
        spark.vy *= spark.friction;
        spark.vy += spark.gravity;

        spark.alpha -= spark.decay;

        drawSpark(spark);

        if (
            spark.alpha <= 0 ||
            spark.x < -50 ||
            spark.x > width + 50 ||
            spark.y > height + 50
        ) {
            sparks.splice(i, 1);
        }
    }

    fireworksAnimation =
        requestAnimationFrame(animateFireworks);
}

function createFireworks() {
    stopFireworks();

    particles.replaceChildren();

    resizeFireworksCanvas();

    rockets = [];
    sparks = [];

    fireworksRunning = true;
    lastFireworkLaunch = 0;
    nextFireworkDelay = 300;

    fireworksAnimation =
        requestAnimationFrame(animateFireworks);
}

function stopFireworks() {
    fireworksRunning = false;

    if (fireworksAnimation !== null) {
        cancelAnimationFrame(fireworksAnimation);
        fireworksAnimation = null;
    }

    rockets = [];
    sparks = [];

    fireworksContext.setTransform(1, 0, 0, 1, 0, 0);

    fireworksContext.clearRect(
        0,
        0,
        fireworksCanvas.width,
        fireworksCanvas.height
    );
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

    overlay.classList.remove(
        "christmas-theme",
        "newyear-theme"
    );

    celebrationYear.hidden = true;
    celebrationYear.textContent = "";

    // El botón solo aparece durante la celebración de Navidad.
    celebrationClose.hidden = type !== "christmas";

    if (type === "christmas") {
        overlay.classList.add("christmas-theme");

        celebrationIcon.textContent = "🎄";
        celebrationTitle.textContent = "¡FELIZ NAVIDAD!";

        celebrationMessage.textContent =
            "Os deseamos alegría, paz y felicidad. Que esta temporada esté llena de momentos inolvidables para todos.";

        celebrationClose.textContent = "CONTINUAR";

        createSnow();

    } else {
        overlay.classList.add("newyear-theme");

        celebrationIcon.textContent = "🎆";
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
    // No reiniciar la página después de finalizar Año Nuevo.

    if (finishedAfterNewYear) {
        return;
    }

    const now = new Date();

    const year = now.getFullYear();
    const month = now.getMonth();
    const day = now.getDate();

    // Celebración de Navidad: 25 de diciembre.

    if (
        month === 11 &&
        day === 25 &&
        !wasCelebrated("christmas", year)
    ) {
        showCelebration("christmas", year);
        return;
    }

    // Navidad permanece oculta después de su celebración.

    const christmasIsOver =
        afterChristmas || (month === 11 && day >= 25);

    if (christmasIsOver) {
        christmasCard.hidden = true;
        countdownGrid.classList.add("single");
    } else {
        christmasCard.hidden = false;
        countdownGrid.classList.remove("single");
    }

    // Celebración de Año Nuevo: 1 de enero.

    if (
        month === 0 &&
        day === 1 &&
        !wasCelebrated("newyear", year)
    ) {
        showCelebration("newyear", year);
        return;
    }

    // A partir del 2 de enero, ambas cuentas atrás vuelven
    // a mostrarse al cargar la página normalmente.

    if (month === 0 && day > 1 && !afterChristmas) {
        christmasCard.hidden = false;
        newYearCard.hidden = false;
        countdownGrid.classList.remove("single");
    }

    // Mantener actualizados ambos contadores.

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
        /*
          DESPUÉS DE NAVIDAD:
          Ocultar definitivamente la tarjeta de Navidad
          durante esta sesión y dejar activa la cuenta atrás
          de Año Nuevo.
        */

        afterChristmas = true;

        countdownView.hidden = false;

        christmasCard.hidden = true;
        newYearCard.hidden = false;

        countdownGrid.classList.add("single");

        renderCountdowns();

    } else {
        /*
          DESPUÉS DE AÑO NUEVO:
          Finalizar la experiencia.
          No volver a mostrar ninguna cuenta atrás.
        */

        finishedAfterNewYear = true;

        countdownView.hidden = true;

        christmasCard.hidden = true;
        newYearCard.hidden = true;

        countdownGrid.classList.remove("single");
    }
});

/* BOTÓN DE PANTALLA COMPLETA */

document.getElementById("fullscreen-button").addEventListener(
    "click",
    async () => {
        try {
            if (!document.fullscreenElement) {
                await document.documentElement.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch (error) {
            console.warn(
                "La pantalla completa no está disponible en este navegador.",
                error
            );
        }
    }
);

/* MODO DE PRUEBA */

if (testCelebration === "christmas") {
    showCelebration(
        "christmas",
        new Date().getFullYear(),
        true
    );

} else if (testCelebration === "newyear") {
    showCelebration(
        "newyear",
        new Date().getFullYear() + 1,
        true
    );

} else {
    renderCountdowns();
}

/* ACTUALIZACIÓN CADA SEGUNDO */

setInterval(() => {
    if (overlay.hidden && !finishedAfterNewYear) {
        renderCountdowns();
    }
}, 1000);
