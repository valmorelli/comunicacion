# Digitalizacion Pro
**Trabajo Practico - Tecnologia y Gestion Web | UTN FRLP**

Aplicacion web Cliente-Servidor que simula el proceso de digitalizacion analogico-digital mediante muestreo espacial y cuantizacion de color.

---

## Estructura del proyecto


```

comunicacion/ (Raiz del Repositorio)
├── backend/
│   ├── server.py          ← Servidor Flask (API REST)
│   └── requirements.txt   ← Dependencias Python originales
├── frontend/
│   ├── index.html         ← Interfaz principal (UI)
│   ├── style.css          ← Estilos personalizados
│   └── app.js             ← Logica JavaScript del cliente
└── README.md              ← Guia de uso e instalacion

```

---

## Instrumento de ejecucion

### Requisitos previos
- Python 3.9 o superior (Probado y adaptado para que ande en entornos nuevos como Python 3.14+)
- Navegador moderno con acceso a internet (para cargar Tailwind y fuentes desde CDN)

---

### Paso 1 - Configurar el Entorno Virtual y dependencias

Para evitar inconvenientes con versiones globales en Windows/Linux y hacer que funcionen bien las librerias de calculo, **es obligatorio** usar un entorno virtual (`venv`).

Abrir la terminal en la raiz del proyecto y meter estos comandos en orden:

```bash
# 1. Entrar a la carpeta del servidor
cd backend

# 2. Crear el entorno virtual (va a armar la carpetita venv aca adentro)
python -m venv venv

# 3. Activar el entorno virtual
# En Windows (PowerShell):
.\venv\Scripts\activate
# En Linux/macOS:
source venv/bin/activate

```

>*Nota: Te vas a dar cuenta de que esta activo porque te va a aparecer un `(venv)` al principio de la linea de comandos en la terminal.*

#### Instalacion manual de librerias (Importante):

Como el archivo requirements.txt original tira error de compilacion nativa en las versiones mas nuevas de Python, hay que instalar las cosas a mano con este orden para que no se rompa:

```bash
# A. Actualizar las herramientas de instalacion del entorno
python -m pip install --upgrade pip setuptools wheel

# B. Instalar el servidor web y el procesador de imagenes base
pip install flask pillow flask-cors

# C. Instalar la version compatible de NumPy para entornos modernos
pip install numpy --pre

```

---

### Paso 2 - Iniciar el servidor Flask

Con el entorno virtual activo `(venv)` dentro de la carpeta `backend`, levantar el servidor:

```bash
python server.py

```

**Salida esperada en consola:**

```text
Servidor activo en http://localhost:5000
 * Running on [http://127.0.0.1:5000](http://127.0.0.1:5000)

```

>*Nota: Si salta el cartel del Firewall de Windows pidiendo permisos al arrancar, dale a "Permitir acceso" (Allow).*

**Verificacion:** Abrir en el navegador [http://localhost:5000/health](https://www.google.com/search?q=http://localhost:5000/health).

Te tiene que mostrar en pantalla: `{"status": "ok"}`

---

### Paso 3 - Abrir el cliente (Frontend)

**No cierres la terminal del servidor.** Dejala corriendo de fondo y anda a abrir la pantalla web:

1. Abrir el explorador de archivos de Windows de forma normal.
2. Ir a la carpeta `frontend/`.
3. Darle **doble clic al archivo `index.html**` (o arrastralo a una pestaña de Chrome).

*El frontend necesita internet para cargar los estilos de Tailwind CSS, fuentes Inter y Material Symbols desde la CDN.*

---

### Paso 4 - Como usar la aplicacion

1. Clic en **"Cargar Imagen (JPEG/PNG)"** o arrastrar una foto al panel izquierdo.
2. Cambiar los parametros en el panel de control:
* **Resolucion** (100x100 / 500x500 / 1000x1000) -> Modifica el muestreo espacial.
* **Bits por Canal** (1 bit / 8 bits / 24 bits) -> Modifica la cuantizacion de color.


3. La imagen se procesa automaticamente mandando peticiones HTTP a la API. Tambien esta el boton manual **"Digitalizar"**.
4. El panel derecho te muestra la imagen procesada por el servidor, el tamano final del archivo y el % de compresion.
5. El boton **"Descargar"** te guarda el resultado final como un archivo PNG cuantizado.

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

* **Frontend:** HTML5, Tailwind CSS (CDN), Vanilla JavaScript (ES2022).
* **Backend:** Python 3, Flask 3, Flask-CORS (para que el navegador no bloquee las peticiones locales).
* **Procesamiento de Imagenes:** Pillow (PIL) y NumPy para manejo matricial de los canales de color.
* **Protocolo:** API REST usando `fetch()`, `FormData` y transferencia de binarios.

```

```