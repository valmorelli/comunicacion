from flask import Flask, request, send_file, jsonify
from flask_cors import CORS
from PIL import Image
import numpy as np
import io
import os

app = Flask(__name__)
CORS(app)

try:
    RESAMPLE = Image.Resampling.LANCZOS
except AttributeError:
    RESAMPLE = Image.LANCZOS

RESOLUCIONES = {
    "100x100": (100, 100),
    "500x500": (500, 500),
    "1000x1000": (1000, 1000),
}

BITS_CANAL = {
    "1": 1,
    "8": 8,
    "24": 24,
}

def cuantizar(imagen_np: np.ndarray, bits: int) -> np.ndarray:
    if bits >= 24:
        return imagen_np.copy()

    niveles = 2 ** bits
    paso = 256.0 / niveles
    resultado = np.floor(imagen_np.astype(np.float32) / paso) * paso
    return np.clip(resultado, 0, 255).astype(np.uint8)

@app.route("/digitalizar", methods=["POST"])
def digitalizar():
    if "imagen" not in request.files:
        return jsonify({"error": "No se recibió ningún archivo."}), 400

    archivo = request.files["imagen"]
    if archivo.filename == "":
        return jsonify({"error": "El archivo no tiene nombre."}), 400

    resolucion_key = request.form.get("resolucion", "100x100")
    bits_key = request.form.get("bits", "8")

    if resolucion_key not in RESOLUCIONES:
        return jsonify({"error": f"Resolución no válida: {resolucion_key}"}), 400
    if bits_key not in BITS_CANAL:
        return jsonify({"error": f"Bits por canal no válido: {bits_key}"}), 400

    ancho, alto = RESOLUCIONES[resolucion_key]
    bits = BITS_CANAL[bits_key]

    try:
        imagen = Image.open(archivo.stream).convert("RGB")
    except Exception as e:
        return jsonify({"error": f"No se pudo abrir la imagen: {str(e)}"}), 400

    imagen_resized = imagen.resize((ancho, alto), RESAMPLE)
    imagen_np = np.array(imagen_resized)
    imagen_cuantizada = cuantizar(imagen_np, bits)
    imagen_resultado = Image.fromarray(imagen_cuantizada)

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
    return jsonify({"status": "ok"}), 200

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    print(f"Servidor activo en http://localhost:{port}")
    app.run(debug=True, host="0.0.0.0", port=port)