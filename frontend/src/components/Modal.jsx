import { useEffect, useRef } from "react";

export default function Modal({ open, title, onClose, children }) {
  const dialogRef = useRef(null);

  // Close on ESC
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Focus the first focusable element when opening
  useEffect(() => {
    if (!open) return;
    const el = dialogRef.current;
    if (!el) return;
    // try focus first input/button
    const focusable = el.querySelector(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    focusable?.focus();
  }, [open]);

  if (!open) return null;

  const backdropStyle = {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  };

  const panelStyle = {
    background: "#fff",
    borderRadius: 8,
    boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
    width: "min(680px, 92vw)",
    maxHeight: "85vh",
    overflow: "auto",
    padding: "1rem",
  };

  return (
    <div
      style={backdropStyle}
      aria-hidden="false"
      aria-modal="true"
      role="dialog"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.(); // click backdrop to close
      }}
    >
      <div ref={dialogRef} style={panelStyle}>
        {title ? <h2 className="form-section-heading" style={{ marginTop: 0 }}>{title}</h2> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}
