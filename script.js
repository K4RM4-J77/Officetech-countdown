
/*
==================================================
PROJECT: OFFICETECH COUNTDOWN
AUTHOR: JAVIER BUELOHA SANI
ROLE: Project Developer
ORGANIZATION: OFFICETECH
YEAR: 2026

Copyright © 2026 JAVIER BUELOHA SANI.
All rights reserved.

Developed with AI assistance.
==================================================
*/


// COUNTDOWN DATE CALCULATION

function obtenerFechaObjetivo(mes, dia) {
    const ahora = new Date();
    let anio = ahora.getFullYear();

    let objetivo = new Date(anio, mes, dia, 0, 0, 0);

    const mismoDia =
        ahora.getFullYear() === objetivo.getFullYear() &&
        ahora.getMonth() === objetivo.getMonth() &&
        ahora.getDate() === objetivo.getDate();

    if (ahora > objetivo && !mismoDia) {
        objetivo = new Date(anio + 1, mes, dia, 0, 0, 0);
    }

    return objetivo;
}


// CELEBRATION ELEMENTS

const celebrationOverlay = document.getElementById("celebration-overlay");
const celebrationParticles = document.getElementById("celebration-particles");

const celebrationIcon = document.getElementById("celebration-icon");
const celebrationTitle = document.getElementById("celebration-title");
const celebrationMessage = document.getElementById("celebration-message");

const celebrationClose = document.getElementById("celebration-close");

let celebrationShownFor = "";


// GENERATE ANIMATION PARTICLES

function crearParticulas(tipo) {

    celebrationParticles.innerHTML = "";

    const cantidad = 55;

    for (let i = 0; i < cantidad; i++) {

        const particle = document.createElement("span");

        particle.style.setProperty("--left", Math.random() * 100 + "%");
        particle.style.setProperty("--top", Math.random() * 80 + "%");

        particle.style.setProperty(
            "--size",
            tipo === "christmas"
                ? (Math.random() * 18 + 8) + "px"
                : (Math.random() * 5 + 3) + "px"
        );

        particle.style.setProperty(
            "--duration",
            tipo === "christmas"
                ? (Math.random() * 6 + 5) + "s"
                : (Math.random() * 2 + 1.5) + "s"
        );

        particle.style.setProperty(
            "--delay",
            (Math.random() * 5) + "s"
        );

        if (tipo === "christmas") {
            particle.textContent = Math.random() > 0.5 ? "❄" : "✦";
        }

        celebrationParticles.appendChild(particle);
    }
}


// SHOW CELEBRATION

function mostrarCelebracion(tipo) {

    if (celebrationShownFor === tipo) {
        return;
    }

    celebrationShownFor = tipo;

    celebrationOverlay.classList.remove(
        "christmas-theme",
        "newyear-theme"
    );

    if (tipo === "christmas") {

        celebrationOverlay.classList.add("christmas-theme");

        celebrationIcon.textContent = "🎄";
        celebrationTitle.textContent = "MERRY CHRISTMAS!";
        celebrationMessage.textContent =
            "Wishing everyone joy, peace and happiness.";

    } else {

        celebrationOverlay.classList.add("newyear-theme");

        celebrationIcon.textContent = "🎆";
        celebrationTitle.textContent = "HAPPY NEW YEAR!";
        celebrationMessage.textContent =
            "A new year. New dreams. New possibilities.";

    }

    crearParticulas(tipo);

    celebrationOverlay.hidden = false;
}


// CLOSE CELEBRATION

if (celebrationClose) {

    celebrationClose.addEventListener("click", function () {

        celebrationOverlay.hidden = true;

        celebrationParticles.innerHTML = "";

    });

}


// CHECK IF TODAY IS THE CELEBRATION DATE

function comprobarCelebracion() {

    const ahora = new Date();

    const mes = ahora.getMonth();
    const dia = ahora.getDate();

    const fechaActual =
        ahora.getFullYear() + "-" +
        String(mes + 1).padStart(2, "0") + "-" +
        String(dia).padStart(2, "0");

    if (mes === 11 && dia === 25) {

        mostrarCelebracion("christmas");

    } else if (mes === 0 && dia === 1) {

        mostrarCelebracion("newyear");

    } else {

        celebrationShownFor = "";

    }
}


// UPDATE INDIVIDUAL COUNTDOWN

function actualizarCuentaRegresiva(mes, dia, prefijo, mensaje) {

    const ahora = new Date();
    const objetivo = obtenerFechaObjetivo(mes, dia);

    const diferencia = objetivo.getTime() - ahora.getTime();

    const diasElemento = document.getElementById(prefijo + "-days");
    const horasElemento = document.getElementById(prefijo + "-hours");
    const minutosElemento = document.getElementById(prefijo + "-minutes");
    const segundosElemento = document.getElementById(prefijo + "-seconds");
    const mensajeElemento = document.getElementById(prefijo + "-message");

    if (diferencia <= 0) {

        diasElemento.textContent = "00";
        horasElemento.textContent = "00";
        minutosElemento.textContent = "00";
        segundosElemento.textContent = "00";

        mensajeElemento.textContent = mensaje;

        return;
    }

    const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));
    const horas = Math.floor((diferencia / (1000 * 60 * 60)) % 24);
    const minutos = Math.floor((diferencia / (1000 * 60)) % 60);
    const segundos = Math.floor((diferencia / 1000) % 60);

    diasElemento.textContent = String(dias).padStart(2, "0");
    horasElemento.textContent = String(horas).padStart(2, "0");
    minutosElemento.textContent = String(minutos).padStart(2, "0");
    segundosElemento.textContent = String(segundos).padStart(2, "0");

    mensajeElemento.textContent = "The countdown is on!";
}


// UPDATE ALL COUNTDOWNS

function actualizarTodo() {

    actualizarCuentaRegresiva(
        11,
        25,
        "christmas",
        "Merry Christmas! 🎄"
    );

    actualizarCuentaRegresiva(
        0,
        1,
        "newyear",
        "Happy New Year! 🎆"
    );

    const yearElement = document.getElementById("current-year");

    if (yearElement) {
        yearElement.textContent =
            "© " + new Date().getFullYear() + " | Special Moments";
    }

    comprobarCelebracion();
}

actualizarTodo();

setInterval(actualizarTodo, 1000);


// SWITCH BETWEEN COUNTDOWN AND CALENDAR

const countdownView = document.getElementById("countdown-view");
const calendarView = document.getElementById("calendar-view");

const showCalendarButtons =
    document.querySelectorAll("[data-show-calendar]");

const showCountdownButtons =
    document.querySelectorAll("[data-show-countdown]");


function mostrarCalendario() {

    countdownView.hidden = true;
    calendarView.hidden = false;

    window.scrollTo(0, 0);
}


function mostrarCuentaRegresiva() {

    calendarView.hidden = true;
    countdownView.hidden = false;

    window.scrollTo(0, 0);
}


showCalendarButtons.forEach(function (button) {
    button.addEventListener("click", mostrarCalendario);
});


showCountdownButtons.forEach(function (button) {
    button.addEventListener("click", mostrarCuentaRegresiva);
});


// FULL SCREEN CONTROL

const fullscreenButton = document.getElementById("fullscreen-button");

if (fullscreenButton) {

    fullscreenButton.addEventListener("click", async function () {

        try {

            if (!document.fullscreenElement) {
                await document.documentElement.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }

        } catch (error) {
            console.log("Full screen is not available:", error);
        }

    });


    document.addEventListener("fullscreenchange", function () {

        fullscreenButton.textContent = document.fullscreenElement
            ? "⛶ EXIT FULL SCREEN"
            : "⛶ ENTER FULL SCREEN";

    });

}
