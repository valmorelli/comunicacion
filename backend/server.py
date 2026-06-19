"""
Digitalización Pro – Servidor Backend
Tecnología y Gestión Web | UTN FRLP

Servidor Flask con API REST que:
  1. Recibe una imagen JPEG/PNG + parámetros por FormData
  2. Aplica muestreo espacial con PIL (Image.resize)
  3. Aplica cuantización de color con NumPy
  4. Devuelve la imagen procesada como PNG binario
"""

from flask import Flask, request, send_file, jsonify
from flask_cors import CORS
from PIL import Image
import numpy as np
import io
import os

app = Flask(__name__)
CORS(app)  # Necesario para que el navegador pueda comunicarse con este servidor


# ── Parámetros válidos ────────────────────────────────────────────────────────

RESOLUCIONES = {
    "100x100":   (100, 100),
    "500x500":   (500, 500),
    "1000x1000": (1000, 1000),
}

BITS_CANAL = {
    "1":  1,
    "8":  8,
    "24": 24,
}


# ── Lógica de procesamiento ───────────────────────────────────────────────────

def cuantizar(imagen_np: np.ndarray, bits: int) -> np.ndarray:
    """
    Cuantización uniforme por canal.

    Reduce la profundidad de color simulando un conversor A/D con `bits` bits.
    Con N bits por canal hay 2^N niveles posibles en el rango [0, 255].

    Fórmula:
        paso    = 256 / 2^bits
        pixel'  = floor(pixel / paso) * paso

    Ejemplos:
        bits=1 → 2 niveles  → paso=128 → solo 0 o 128
        bits=8 → 256 niveles → paso=1  → imagen sin cambio
    """
    if bits >= 24:
        return imagen_np.copy()

    niveles = 2 ** bits
    paso = 256.0 / niveles

    resultado = np.floor(imagen_np.astype(np.float32) / paso) * paso
    resultado = np.clip(resultado, 0, 255).astype(np.uint8)
    return resultado


# ── Endpoints ─────────────────────────────────────────────────────────────────

@app.route("/digitalizar", methods=["POST"])
def digitalizar():
    """
    POST /digitalizar
    Recibe: multipart/form-data con campos:
        - imagen     : archivo JPEG o PNG
        - resolucion : "100x100" | "500x500" | "1000x1000"
        - bits       : "1" | "8" | "24"
    Devuelve: imagen PNG procesada (application/octet-stream)
    """

    # 1. Validar que llegó un archivo
    if "imagen" not in request.files:
        return jsonify({"error": "No se recibió ningún archivo."}), 400

    archivo = request.files["imagen"]
    if archivo.filename == "":
        return jsonify({"error": "El archivo no tiene nombre."}), 400

    # 2. Leer parámetros del formulario
    resolucion_key = request.form.get("resolucion", "100x100")
    bits_key       = request.form.get("bits", "8")

    if resolucion_key not in RESOLUCIONES:
        return jsonify({"error": f"Resolución no válida: {resolucion_key}"}), 400
    if bits_key not in BITS_CANAL:
        return jsonify({"error": f"Bits por canal no válido: {bits_key}"}), 400

    ancho, alto = RESOLUCIONES[resolucion_key]
    bits        = BITS_CANAL[bits_key]

    # 3. Abrir la imagen con PIL
    try:
        imagen = Image.open(archivo.stream).convert("RGB")
    except Exception as e:
        return jsonify({"error": f"No se pudo abrir la imagen: {str(e)}"}), 400

    # 4. Muestreo espacial: resize a la resolución elegida
    imagen_resized = imagen.resize((ancho, alto), Image.LANCZOS)

    # 5. Cuantización de color
    imagen_np         = np.array(imagen_resized)
    imagen_cuantizada = cuantizar(imagen_np, bits)
    imagen_resultado  = Image.fromarray(imagen_cuantizada)

    # 6. Guardar en memoria como PNG y enviar
    buffer = io.BytesIO()
    imagen_resultado.save(buffer, format="PNG", optimize=True)
    buffer.seek(0)

    return send_file(
        buffer,
        mimetype="image/png",
        as_attachment=False,
        download_name="digitalizada.png",
    )


@app.route("/health", methods=["GET"])
def health():
    """Verificación rápida de que el servidor está activo."""
    return jsonify({"status": "ok"}), 200


# ── Arranque ──────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    print(f"Servidor activo en http://localhost:{port}")
    app.run(debug=True, host="0.0.0.0", port=port)
