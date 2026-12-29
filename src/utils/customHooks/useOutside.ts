import { useEffect, RefObject } from "react";

/* Calls onOutside() when the user presses the mouse outside the referenced element. */
export default function useOutside(ref: RefObject<HTMLElement>, onOutside: () => void) {
  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && onOutside();
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [ref, onOutside]);
}
