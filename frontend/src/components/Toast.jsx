import { useEffect } from "react";

export default function Toast({ message, type = "info", onDismiss }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onDismiss, 3500);
    return () => clearTimeout(timer);
  }, [message, onDismiss]);

  return (
    <div
      className={`toast${message ? " show" : ""}${type === "error" ? " error" : ""}`}
      role="alert"
      aria-live="assertive"
    >
      {message}
    </div>
  );
}
