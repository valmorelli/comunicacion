import { useState } from "react";

export default function PanelOriginal({ previewSrc, metaText, onFile, onTriggerUpload }) {
  const [drag, setDrag] = useState(false);

  return (
    <>
      <div
        className={`flex-1 bg-surface-container-low border border-outline-variant rounded-lg flex items-center justify-center min-h-[400px] relative overflow-hidden group cursor-pointer transition-colors ${
          drag ? "drag-active" : ""
        }`}
        title="Hacé clic o arrastrá una imagen aquí"
        onClick={() => !previewSrc && onTriggerUpload()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          const file = e.dataTransfer.files?.[0];
          if (file) onFile(file);
        }}
      >
        {previewSrc ? (
          <img
            src={previewSrc}
            alt="Imagen original"
            className="img-preview"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-outline group-hover:text-secondary transition-colors pointer-events-none">
            <span
              className="material-symbols-outlined text-[64px]"
              style={{ fontVariationSettings: "'FILL' 0" }}
            >
              image
            </span>
            <span className="font-label-xs text-label-xs">Esperando archivo...</span>
            <span className="font-label-xs text-label-xs opacity-60">
              Hacé clic o arrastrá una imagen
            </span>
          </div>
        )}
      </div>

      <div className="bg-surface-container-lowest border border-outline-variant rounded p-3 flex justify-between items-center">
        <span className="font-label-xs text-label-xs text-secondary uppercase tracking-wider">
          Metadatos
        </span>
        <span className="font-mono-technical text-mono-technical text-on-surface">
          {metaText}
        </span>
      </div>
    </>
  );
}