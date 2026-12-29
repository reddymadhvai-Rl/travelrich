/* Shared button – uses the app's existing .zbtn styles.
   variant: "primary" (default) | "ghost"   ·   busy shows a spinner and disables the button */
export default function Button({ variant = "primary", busy = false, disabled, className = "", children, type = "button", ...rest }: any) {
  const cls = ["zbtn", variant === "ghost" ? "ghost" : "", className].filter(Boolean).join(" ");
  return (
    <button type={type} className={cls} disabled={disabled || busy} {...rest}>
      {busy && <span className="zspinner on-btn" aria-hidden="true" />}
      {children}
    </button>
  );
}
