import React from "react";

export default function ConfirmDialog({
  open,
  title,
  message,
  onConfirm,
  onClose,
  description
}) {
  if (!open) return null;
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.4)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{ background: "#645656ff", padding: 20, borderRadius: 6, width: 300 }}
      >
        <h4>{title || "Confirm"}</h4>
        <p>{message || "Are you sure?"}</p>
        <p>{description || "Are you sure?"}</p>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button onClick={onClose}>Cancel</button>
          <button
            onClick={onConfirm}
            style={{ background: "red", color: "#fff" }}
          >
            Yes
          </button>
        </div>
      </div>
    </div>
  );
}
