import { useId } from "react";

/* Shared labelled text input with an optional error line – uses the app's .zf field styles. */
export default function Input({ label, error, required, hint, className = "", id, ...rest }: any) {
  const auto = useId();
  const fid = id || auto;
  return (
    <div className={`zf ${error ? "vf-err" : ""} ${className}`}>
      {label && <label htmlFor={fid}>{label}{required && <span className="zreq">*</span>}</label>}
      <input id={fid} aria-invalid={!!error} {...rest} />
      {hint && !error && <small className="vf-hint">{hint}</small>}
      {error && <small className="zerr">{error}</small>}
    </div>
  );
}
