import { useEffect, useState } from "react";

/* thumbnail of a chosen File or of a saved file URL */
export default function FilePreview({ file, alt }: { file: File | string; alt: string }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    if (typeof file === "string") { setSrc(file); return; }
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return src ? <img src={src} alt={alt} style={{ marginTop: 6, maxHeight: 90, borderRadius: 6, objectFit: "cover" }} /> : null;
}
