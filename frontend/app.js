"use strict";

const API_URL = "http://localhost:5000";

 
const fileInput          = document.getElementById("file-input");
const btnCargar          = document.getElementById("btn-cargar");
const btnDigitalizar     = document.getElementById("btn-digitalizar");
const btnDescargar       = document.getElementById("btn-descargar");
const selectResolucion   = document.getElementById("resolucion");
const selectBits         = document.getElementById("bits");
const panelOriginal      = document.getElementById("panel-original");
const panelOutput        = document.getElementById("panel-output");
const placeholderOrig    = document.getElementById("placeholder-orig");
const placeholderOut     = document.getElementById("placeholder-out");
const spinnerOut         = document.getElementById("spinner-out");
const imgOriginal        = document.getElementById("img-original");
const imgDigitalizada    = document.getElementById("img-digitalizada");
const imgBadge           = document.getElementById("img-badge");
const metaOriginal       = document.getElementById("meta-original");
const metaResultante     = document.getElementById("meta-resultante");
const comprBar           = document.getElementById("compr-bar");
const comprPct           = document.getElementById("compr-pct");
const comprFill          = document.getElementById("compr-fill");
const comprRow           = document.getElementById("compr-row");
const toastEl            = document.getElementById("toast");

let toastTimer           = null;
let archivoActual  = null;   
let tamanoOriginal = 0;      
let urlResultante  = null;   

function formatBytes(bytes) {
    if (!bytes || bytes === 0) return "-- KB";
    if (bytes < 1024)        return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

function mostrarToast(mensaje, tipo = "error") {
    toastEl.textContent = mensaje;
    toastEl.className = `toast toast-${tipo}`;
    toastEl.style.display = "flex";

    const icono = document.createElement("span");
    icono.className = "material-symbols-outlined";
    icono.style.fontSize = "18px";
    icono.textContent = tipo === "error" ? "error" : "check_circle";
    toastEl.prepend(icono);

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toastEl.style.display = "none";
    }, 3500);
}

function actualizarCompresion(bytesOrig, bytesResult) {
    if (!bytesOrig || !bytesResult) return;

    const pct = Math.max(0, ((1 - bytesResult / bytesOrig) * 100)).toFixed(1);

    comprFill.style.width = pct + "%";
    comprPct.textContent  = pct + "%";
    comprRow.classList.remove("hidden");
}


function procesarArchivoSeleccionado(archivo) {
    if (!archivo) return;

    if (!["image/jpeg", "image/png"].includes(archivo.type)) {
        mostrarToast("Solo se aceptan archivos JPEG o PNG.", "error");
        return;
    }

    archivoActual  = archivo;
    tamanoOriginal = archivo.size;

    limpiarOutput();

    const reader = new FileReader();
    reader.onload = (e) => {
        imgOriginal.src = e.target.result;
        imgOriginal.classList.remove("hidden");
        placeholderOrig.classList.add("hidden");
    };
    reader.readAsDataURL(archivo);

    metaOriginal.textContent = "Tamaño Original: " + formatBytes(archivo.size);

    btnDigitalizar.disabled = false;
    btnDigitalizar.classList.remove("opacity-50", "cursor-not-allowed");
}

function limpiarOutput() {
    imgDigitalizada.src = "";
    imgDigitalizada.classList.add("hidden");
    imgBadge.classList.add("hidden");
    placeholderOut.classList.remove("hidden");
    spinnerOut.classList.add("hidden");
    metaResultante.textContent = "Tamaño Resultante: -- KB";
    comprRow.classList.add("hidden");
    btnDescargar.classList.add("hidden");

    if (urlResultante) {
        URL.revokeObjectURL(urlResultante); 
        urlResultante = null;
    }
}


async function digitalizar() {
    if (!archivoActual) {
        mostrarToast("Primero cargá una imagen.", "error");
        return;
    }

    const resolucion = selectResolucion.value;                         
    const bitsStr    = selectBits.value.replace(/\D/g, "");            

    placeholderOut.classList.add("hidden");
    spinnerOut.classList.remove("hidden");
    imgDigitalizada.classList.add("hidden");
    imgBadge.classList.add("hidden");
    btnDigitalizar.disabled = true;
    btnDigitalizar.classList.add("opacity-50");

    try {
        const formData = new FormData();
        formData.append("imagen",     archivoActual);
        formData.append("resolucion", resolucion);
        formData.append("bits",       bitsStr);

        const response = await fetch(`${API_URL}/digitalizar`, {
            method: "POST",
            body:   formData,
            });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error || `Error HTTP ${response.status}`);
        }

        const blob = await response.blob();

        if (urlResultante) URL.revokeObjectURL(urlResultante);
        urlResultante = URL.createObjectURL(blob);

        imgDigitalizada.src = urlResultante;
        imgDigitalizada.classList.remove("hidden");
        spinnerOut.classList.add("hidden");
        placeholderOut.classList.add("hidden");

        imgBadge.textContent = resolucion + " · " + selectBits.value;
        imgBadge.classList.remove("hidden");

        metaResultante.textContent = "Tamaño Resultante: " + formatBytes(blob.size);

        actualizarCompresion(tamanoOriginal, blob.size);

        btnDescargar.href = urlResultante;
        btnDescargar.download = `digitalizada_${resolucion}_${bitsStr}bit.png`;
        btnDescargar.classList.remove("hidden");

        mostrarToast("Imagen digitalizada correctamente.", "success");

    } catch (err) {
        spinnerOut.classList.add("hidden");
        placeholderOut.classList.remove("hidden");
        mostrarToast("Error: " + err.message, "error");
        console.error(err);
    } finally {
        btnDigitalizar.disabled = false;
        btnDigitalizar.classList.remove("opacity-50");
    }
}

btnCargar.addEventListener("click", () => fileInput.click());

fileInput.addEventListener("change", (e) => {
    if (e.target.files[0]) procesarArchivoSeleccionado(e.target.files[0]);
});

btnDigitalizar.addEventListener("click", digitalizar);

selectResolucion.addEventListener("change", () => {
    if (archivoActual) digitalizar();
});
selectBits.addEventListener("change", () => {
    if (archivoActual) digitalizar();
});

panelOriginal.addEventListener("dragover", (e) => {
    e.preventDefault();  
    panelOriginal.classList.add("drag-active");
});

panelOriginal.addEventListener("dragleave", () => {
    panelOriginal.classList.remove("drag-active");
});

panelOriginal.addEventListener("drop", (e) => {
    e.preventDefault();
    panelOriginal.classList.remove("drag-active");
    const archivo = e.dataTransfer.files[0];
    if (archivo) procesarArchivoSeleccionado(archivo);
});

panelOriginal.addEventListener("click", () => {
    if (!archivoActual) fileInput.click();
});

btnDigitalizar.disabled = true;
btnDigitalizar.classList.add("opacity-50", "cursor-not-allowed");
