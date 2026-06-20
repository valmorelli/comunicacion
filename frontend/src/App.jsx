import { useEffect, useRef, useState } from "react";
import PanelOriginal from "./components/PanelOriginal";
import PanelOutput from "./components/PanelOutput";
import Toast from "./components/Toast";

function formatBytes(bytes) {
  if (!bytes) return "-- KB";
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1048576).toFixed(2) + " MB";
}

export default function App() {
  const [archivo, setArchivo] = useState(null);
  const [previewOrig, setPreviewOrig] = useState(null);
  const [previewResult, setPreviewResult] = useState(null);
  const [resultSize, setResultSize] = useState(0);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [resolucion, setResolucion] = useState("100x100");
  const [bits, setBits] = useState("1 bit");

  const fileInputRef = useRef(null);
  const resultUrlRef = useRef(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    return () => {
      if (previewOrig) URL.revokeObjectURL(previewOrig);
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    };
  }, [previewOrig]);

  function mostrarToast(message, type = "error") {
    setToast({ message, type });
  }

  function limpiarOutput() {
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = null;
    }
    setPreviewResult(null);
    setResultSize(0);
  }

  function procesarArchivo(file) {
    if (!["image/jpeg", "image/png"].includes(file.type)) {
      mostrarToast("Solo se aceptan archivos JPEG o PNG.", "error");
      return;
    }

    limpiarOutput();
    if (previewOrig) URL.revokeObjectURL(previewOrig);

    setArchivo(file);
    setPreviewOrig(URL.createObjectURL(file));
  }

  async function ejecutarDigitalizacion(file, res, bitsVal) {
    if (!file) {
      mostrarToast("Primero cargá una imagen.", "error");
      return;
    }

    const currentRequest = ++requestIdRef.current;

    limpiarOutput();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("imagen", file);
      formData.append("resolucion", res);
      formData.append("bits", bitsVal.replace(/\D/g, ""));

      const response = await fetch("/digitalizar", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Error HTTP ${response.status}`);
      }

      const blob = await response.blob();

      if (currentRequest !== requestIdRef.current) return;

      const url = URL.createObjectURL(blob);
      resultUrlRef.current = url;
      setPreviewResult(url);
      setResultSize(blob.size);
      mostrarToast("Imagen digitalizada correctamente.", "success");
    } catch (err) {
      if (currentRequest === requestIdRef.current) {
        mostrarToast("Error: " + err.message, "error");
      }
    } finally {
      if (currentRequest === requestIdRef.current) {
        setLoading(false);
      }
    }
  }

  function handleResolucion(e) {
    const val = e.target.value;
    setResolucion(val);
    if (archivo && !loading) ejecutarDigitalizacion(archivo, val, bits);
  }

  function handleBits(e) {
    const val = e.target.value;
    setBits(val);
    if (archivo && !loading) ejecutarDigitalizacion(archivo, resolucion, val);
  }

  const comprPct =
    archivo && resultSize
      ? Math.max(0, (1 - resultSize / archivo.size) * 100).toFixed(1)
      : null;

  const canDigitalizar = !!archivo && !loading;

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      
      <div className="bg-surface-container-lowest text-on-surface font-body-md min-h-screen flex flex-col">
        
        {/* HEADER */}
        <header className="bg-surface-container-lowest border-b border-outline-variant flex justify-between items-center px-margin-desktop h-16 w-full shrink-0">
          <div className="text-title-sm font-title-sm font-bold text-primary">
            Digitalizacion Pro
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => ejecutarDigitalizacion(archivo, resolucion, bits)}
              disabled={!canDigitalizar}
              className={`bg-surface-container text-on-surface-variant border border-outline-variant transition-colors duration-200 ease-in-out px-4 py-2 rounded-lg font-label-xs text-label-xs flex items-center gap-2 ${
                !canDigitalizar ? "opacity-50 cursor-not-allowed" : "hover:bg-surface-container-high cursor-pointer"
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                image_search
              </span>
              Digitalizar
            </button>

            {previewResult && (
              <a
                href={previewResult}
                download={`digitalizada_${resolucion}_${bits.replace(/\D/g, "")}bit.png`}
                className="bg-surface-container text-on-surface-variant border border-outline-variant hover:bg-surface-container-high transition-colors duration-200 ease-in-out px-4 py-2 rounded-lg font-label-xs text-label-xs flex items-center gap-2"
              >
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                  download
                </span>
                Descargar
              </a>
            )}

            <button
              onClick={() => fileInputRef.current?.click()}
              className="bg-primary-container text-on-primary-container hover:bg-surface-tint transition-colors duration-200 ease-in-out px-4 py-2 rounded-lg font-label-xs text-label-xs flex items-center gap-2"
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
                upload
              </span>
              Cargar Imagen (JPEG/PNG)
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) procesarArchivo(file);
              e.target.value = "";
            }}
          />
        </header>

        {/* BARRA DE CONFIGURACIÓN */}
        <div className="bg-surface-container border-b border-outline-variant px-margin-desktop py-unit flex items-center gap-gutter w-full shrink-0 overflow-x-auto">
          <div className="flex items-center gap-2 mr-4 shrink-0">
            <span className="material-symbols-outlined text-secondary">
              settings_suggest
            </span>
            <h2 className="text-title-sm font-title-sm font-medium text-on-surface">
              Configuracion de Escaneo
            </h2>
          </div>

          <div className="h-6 w-px bg-outline-variant mx-2 shrink-0" />

          <div className="flex items-center gap-6 shrink-0">
            <div className="flex flex-col gap-1">
              <label htmlFor="resolucion" className="font-label-xs text-label-xs text-secondary">
                Resolucion
              </label>
              <select
                id="resolucion"
                value={resolucion}
                onChange={handleResolucion}
                disabled={loading}
                className="bg-surface-container-lowest border border-outline-variant rounded text-body-sm font-body-sm px-3 py-1.5 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all cursor-pointer min-w-[120px]"
              >
                <option value="100x100">100×100</option>
                <option value="500x500">500×500</option>
                <option value="1000x1000">1000×1000</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="bits" className="font-label-xs text-label-xs text-secondary">
                Bits por Canal
              </label>
              <select
                id="bits"
                value={bits}
                onChange={handleBits}
                disabled={loading}
                className="bg-surface-container-lowest border border-outline-variant rounded text-body-sm font-body-sm px-3 py-1.5 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all cursor-pointer min-w-[120px]"
              >
                <option value="1 bit">1 bit</option>
                <option value="8 bits">8 bits</option>
                <option value="24 bits">24 bits</option>
              </select>
            </div>
          </div>

          {/* BARRA DE COMPRESIÓN */}
          {comprPct !== null && (
            <div className="ml-auto flex items-center gap-3 shrink-0">
              <span className="font-label-xs text-label-xs text-secondary uppercase tracking-wider">
                Compresión
              </span>
              <div className="w-32 h-1.5 bg-surface-container-high rounded-full overflow-hidden">
                <div
                  className="progress-fill"
                  style={{ width: `${comprPct}%` }}
                />
              </div>
              <span className="font-mono-technical text-mono-technical text-primary font-medium min-w-[40px]">
                {comprPct}%
              </span>
            </div>
          )}
        </div>

        {/* PANEL CENTRAL */}
        <main className="flex-1 max-w-[1440px] mx-auto w-full p-margin-desktop grid grid-cols-1 lg:grid-cols-2 gap-margin-desktop items-stretch">
          
          <section className="flex flex-col gap-4 h-full">
            <div className="flex items-center justify-between">
              <h3 className="font-title-sm text-title-sm text-on-surface">
                Imagen Original
              </h3>
              <span className="bg-surface-container text-on-surface-variant px-2 py-0.5 rounded font-label-xs text-label-xs border border-outline-variant">
                Input
              </span>
            </div>

            <PanelOriginal
              previewSrc={previewOrig}
              metaText={
                archivo
                  ? `Tamaño Original: ${formatBytes(archivo.size)}`
                  : "Tamaño Original: -- KB"
              }
              onFile={procesarArchivo}
              onTriggerUpload={() => fileInputRef.current?.click()}
            />
          </section>

          <section className="flex flex-col gap-4 h-full">
            <div className="flex items-center justify-between">
              <h3 className="font-title-sm text-title-sm text-on-surface">
                Imagen Digitalizada
              </h3>
              <span className="bg-surface-container text-on-surface-variant px-2 py-0.5 rounded font-label-xs text-label-xs border border-outline-variant">
                Output
              </span>
            </div>

            <PanelOutput
              previewSrc={previewResult}
              loading={loading}
              metaText={
                resultSize
                  ? `Tamaño Resultante: ${formatBytes(resultSize)}`
                  : "Tamaño Resultante: -- KB"
              }
              badge={previewResult ? `${resolucion} · ${bits}` : null}
            />
          </section>
        </main>
      </div>
    </>
  );
}