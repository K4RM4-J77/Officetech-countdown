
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

const pad = value => String(value).padStart(2, "0");

const dateKey = (kind, year) =>
    `officetech-${kind}-celebrated-${year}`;

const testCelebration =
    new URLSearchParams(window.location.search).get("celebration");

let currentCelebrationIsTest = false;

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

function createFireworks() {
    particles.replaceChildren();

    const colors = [
        "#FFD76A",
        "#FFF2B0",
        "#FFFFFF",
        "#FF9D42",
        "#9BD7FF",
        "#FF7777",
        "#65FFB8",
        "#D69BFF"
    ];

    // Create several fireworks in different areas of the screen.
    for (let burst = 0; burst < 12; burst++) {
        const centerX = 8 + Math.random() * 84;
        const centerY = 10 + Math.random() * 68;

        const amount = 30 + Math.floor(Math.random() * 16);

        const burstDelay = Math.random() * 2.5;

        for (let i = 0; i < amount; i++) {
            const spark = document.createElement("span");

            const angle = (Math.PI * 2 * i) / amount;
            const distance = 55 + Math.random() * 115;

            const dx = Math.cos(angle) * distance;
            const dy = Math.sin(angle) * distance;

            const color =
                colors[Math.floor(Math.random() * colors.length)];

            spark.className = "firework";

            spark.style.setProperty("--x", `${centerX}%`);
            spark.style.setProperty("--y", `${centerY}%`);

            spark.style.setProperty("--dx", `${dx}px`);
            spark.style.setProperty("--dy", `${dy}px`);

            spark.style.setProperty(
                "--dx-end",
                `${dx * 1.35}px`
            );

            spark.style.setProperty(
                "--dy-end",
                `${dy * 1.35}px`
            );

            spark.style.setProperty("--spark-color", color);

            spark.style.setProperty(
                "--duration",
                `${2.2 + Math.random() * 1.2}s`
            );

            spark.style.setProperty(
                "--delay",
                `${burstDelay + Math.random() * 0.5}s`
            );

            particles.appendChild(spark);
        }
    }
}

/* DISPLAY CELEBRATION */

function showCelebration(type, year, isTest = false) {
    currentCelebrationIsTest = isTest;

    countdownView.hidden = true;
    overlay.hidden = false;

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
