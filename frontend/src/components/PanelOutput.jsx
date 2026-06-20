export default function PanelOutput({ previewSrc, loading, metaText, badge }) {
  return (
    <>
      <div className="flex-1 checkerboard-pattern border border-outline-variant rounded-lg flex items-center justify-center min-h-[400px] relative overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center gap-3">
            <div className="spinner" />
            <span className="font-label-xs text-label-xs text-secondary">
              Procesando imagen...
            </span>
          </div>
        ) : previewSrc ? (
          <>
            <img
              src={previewSrc}
              alt="Imagen digitalizada"
              className="img-preview"
            />
            {badge && (
              <span className="img-badge">
                {badge}
              </span>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 text-outline mix-blend-multiply opacity-50 pointer-events-none">
            <span
              className="material-symbols-outlined text-[64px]"
              style={{ fontVariationSettings: "'FILL' 0" }}
            >
              photo_size_select_large
            </span>
            <span className="font-label-xs text-label-xs">
              Vista Previa
            </span>
          </div>
        )}
      </div>

      <div className="bg-surface-container-lowest border border-outline-variant rounded p-3 flex justify-between items-center">
        <span className="font-label-xs text-label-xs text-secondary uppercase tracking-wider">
          Metadatos
        </span>
        <span className="font-mono-technical text-mono-technical text-primary font-medium">
          {metaText}
        </span>
      </div>
    </>
  );
}