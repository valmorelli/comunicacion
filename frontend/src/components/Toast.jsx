import { useEffect } from "react";

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [toast, onClose]);

  if (!toast) return null;

  const isError = toast.type === "error";

  return (
    <div
      className={`toast ${isError ? "toast-error" : "toast-success"}`}
    >
      <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
        {isError ? "error" : "check_circle"}
      </span>
      <span>{toast.message}</span>
    </div>
  );
}