# Digitalizacion Pro
**Trabajo Practico - Tecnologia y Gestion Web | UTN FRLP**

Aplicacion web Cliente-Servidor que simula el proceso de digitalizacion analogico-digital mediante muestreo espacial y cuantizacion de color.

## Instrumento de ejecucion

### Requisitos previos
- Python 3.9 o superior (Probado y adaptado para que ande en entornos nuevos como Python 3.14+)
- Navegador moderno con acceso a internet (para cargar Tailwind y fuentes desde CDN)

### Como usar la aplicacion

1. Abrir el archivo "iniciar.bat"
2. Clic en **"Cargar Imagen (JPEG/PNG)"** o arrastrar una foto al panel izquierdo.
3. Cambiar los parametros en el panel de control:
* **Resolucion** (100x100 / 500x500 / 1000x1000) -> Modifica el muestreo espacial.
* **Bits por Canal** (1 bit / 8 bits / 24 bits) -> Modifica la cuantizacion de color.
4. La imagen se procesa automaticamente mandando peticiones HTTP a la API. Tambien esta el boton manual **"Digitalizar"**.
5. El panel derecho te muestra la imagen procesada por el servidor, el tamano final del archivo y el % de compresion.
6. El boton **"Descargar"** te guarda el resultado final como un archivo PNG cuantizado.

---

## Info de la API REST

El frontend se conecta con el backend mediante estas rutas locales:

### POST `/digitalizar`

Manda la imagen y los parametros de reduccion.

* **Tipo de peticion:** `multipart/form-data`
* **Cuerpo (Form Data):**
* `imagen`: Archivo (JPEG o PNG)
* `resolucion`: String (`"100x100"` / `"500x500"` / `"1000x1000"`)
* `bits`: String (`"1"` / `"8"` / `"24"`)



**Respuesta:** Imagen PNG binaria procesada (`image/png`).

### GET `/health`

Para chequear el estado del servidor.

* **Respuesta:** JSON `{"status": "ok"}`

---

## Tecnologias usadas

* **Frontend:** HTML5, Tailwind CSS, React JavaScript con Vite.
* **Backend:** Python 3, Flask 3, Flask-CORS (para que el navegador no bloquee las peticiones locales).
* **Procesamiento de Imagenes:** Pillow (PIL) y NumPy para manejo matricial de los canales de color.
* **Protocolo:** API REST usando `fetch()`, `FormData` y transferencia de binarios.

```

```