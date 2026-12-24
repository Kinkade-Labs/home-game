/** A sheet: up from the bottom on a phone, a small panel on a desktop. A tap outside, Esc or back shuts it. */
import { type ReactNode, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./icons";
import { usePopup } from "./popups";

export function Sheet({
  title,
  onClose,
  children,
  wide = false,
}: {
  title: ReactNode;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || el.open) return;
    if (typeof el.showModal === "function") el.showModal();
    else el.setAttribute("open", "");
  }, []);
  // Esc is the dialog's own way out.
  usePopup(true, onClose, { esc: false });
  // The room's deck and back go with the sheet, which sits outside the page's own root.
  return createPortal(
    // biome-ignore lint/a11y/useKeyWithClickEvents: Esc is the dialog's own way out.
    <dialog
      ref={ref}
      className={wide ? "tr-sheet wide" : "tr-sheet"}
      aria-label={typeof title === "string" ? title : undefined}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="tr-sheet-in">
        <header>
          <h2>{title}</h2>
          <button type="button" className="tr-ib" aria-label="Close" onClick={onClose}>
            <Icon name="close" />
          </button>
        </header>
        <div className="tr-sheet-body">{children}</div>
      </div>
    </dialog>,
    document.querySelector(".tr") ?? document.body,
  );
}
