
/*
==================================================
PROJECT: OFFICETECH COUNTDOWN
AUTHOR: JAVIER BUELOHA SANI
ROLE: Project Developer
ORGANIZATION: OFFICETECH
YEAR: 2026
Developed with AI assistance.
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

/* FIREWORKS STATE */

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

/* CURRENT YEAR */

document.getElementById("current-year").textContent =
    `© ${new Date().getFullYear()} OFFICETECH`;

/* EVENT DATES */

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

/* COUNTDOWN CALCULATION */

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

/* CHRISTMAS SNOW */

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

/* NEW YEAR FIREWORKS */

/* Prepare the canvas at the correct screen resolution. */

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

/* Create a rocket that rises before exploding. */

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

/* Create one explosion with naturally scattered particles. */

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

    /* A small bright center gives the explosion more depth. */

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

/* Draw the rocket and its fading trail. */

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

/* Draw each explosion particle with a short fading trail. */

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

/* Main animation loop. */

function animateFireworks(timestamp) {
    if (!fireworksRunning) {
        return;
    }

    const width = overlay.clientWidth;
    const height = overlay.clientHeight;
    const ctx = fireworksContext;

    /* A subtle transparent layer creates natural fading. */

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

    /* Restore normal drawing coordinates after the fade. */

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    ctx.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        0,
        0
    );

    /* Launch fireworks at irregular intervals. */

    if (timestamp - lastFireworkLaunch > nextFireworkDelay) {
        launchRocket();

        lastFireworkLaunch = timestamp;
        nextFireworkDelay = 650 + Math.random() * 950;
    }

    /* Update and draw rockets. */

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

    /* Update and draw explosion particles. */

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

/* Start the New Year fireworks. */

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

/* Stop the animation and clear the canvas. */

function stopFireworks() {
    fireworksRunning = false;

    if (fireworksAnimation !== null) {
        cancelAnimationFrame(fireworksAnimation);
        fireworksAnimation = null;
    }

    rockets = [];
    sparks = [];

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    fireworksContext.setTransform(1, 0, 0, 1, 0, 0);

    fireworksContext.clearRect(
        0,
        0,
        fireworksCanvas.width,
        fireworksCanvas.height
    );

    fireworksContext.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        0,
        0
    );
}

/* Keep the canvas correctly sized if the window changes. */

window.addEventListener("resize", () => {
    if (fireworksRunning) {
        resizeFireworksCanvas();
    }
});

/* DISPLAY CELEBRATION */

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

    celebrationClose.textContent = "CONTINUE";

    if (type === "christmas") {
        overlay.classList.add("christmas-theme");

        celebrationIcon.textContent = "🎄";
        celebrationTitle.textContent = "MERRY CHRISTMAS!";

        celebrationMessage.textContent =
            "Wishing everyone joy, peace and happiness. May this season bring beautiful moments to all.";

        createSnow();

    } else {
        overlay.classList.add("newyear-theme");

        celebrationIcon.textContent = "🎆";
        celebrationTitle.textContent = "HAPPY NEW YEAR!";

        celebrationYear.textContent = year;
        celebrationYear.hidden = false;

        celebrationMessage.textContent =
            "A new chapter begins. May this year bring success, innovation and new opportunities.";

        createFireworks();
    }

    celebrationClose.dataset.event = type;
    celebrationClose.dataset.year = String(year);
}

/* LOCAL STORAGE */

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
        console.warn("Local storage is unavailable.");
    }
}

/* MAIN COUNTDOWN LOGIC */

function renderCountdowns() {
    const now = new Date();

    const year = now.getFullYear();
    const month = now.getMonth();
    const day = now.getDate();

    // Christmas celebration: December 25.

    if (
        month === 11 &&
        day === 25 &&
        !wasCelebrated("christmas", year)
    ) {
        showCelebration("christmas", year);
        return;
    }

    // Hide Christmas after December 25.

    const christmasIsOver =
        month === 11 && day >= 25;

    if (christmasIsOver) {
        christmasCard.hidden = true;
        countdownGrid.classList.add("single");
    } else {
        christmasCard.hidden = false;
        countdownGrid.classList.remove("single");
    }

    // New Year celebration: January 1.

    if (
        month === 0 &&
        day === 1 &&
        !wasCelebrated("newyear", year)
    ) {
        showCelebration("newyear", year);
        return;
    }

    // From January 2, both countdowns return.

    if (month === 0 && day > 1) {
        christmasCard.hidden = false;
        newYearCard.hidden = false;
        countdownGrid.classList.remove("single");
    }

    updateTimer("christmas", getNextChristmas(now));
    updateTimer("newyear", getNextNewYear(now));

    document.getElementById("christmas-message").textContent =
        "The countdown is on!";

    document.getElementById("newyear-message").textContent =
        "A new beginning is coming!";
}

/* CONTINUE BUTTON */

celebrationClose.addEventListener("click", () => {
    const type = celebrationClose.dataset.event;
    const year = Number(celebrationClose.dataset.year);

    // Test mode never saves the celebration as completed.

    if (!currentCelebrationIsTest) {
        markCelebrated(type, year);
    }

    stopFireworks();

    overlay.hidden = true;
    particles.replaceChildren();

    countdownView.hidden = false;

    if (type === "christmas") {
        // After Christmas, only New Year remains.

        christmasCard.hidden = true;
        newYearCard.hidden = false;

        countdownGrid.classList.add("single");

        updateTimer("newyear", getNextNewYear(new Date()));

    } else {
        // After New Year, both countdowns return.

        christmasCard.hidden = false;
        newYearCard.hidden = false;

        countdownGrid.classList.remove("single");

        renderCountdowns();
    }

    currentCelebrationIsTest = false;
});

/* FULL SCREEN BUTTON */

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
                "Fullscreen is not available in this browser.",
                error
            );
        }
    }
);

/* TEST MODE */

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

/* UPDATE EVERY SECOND */

setInterval(() => {
    if (overlay.hidden && !testCelebration) {
        renderCountdowns();
    }
}, 1000);
