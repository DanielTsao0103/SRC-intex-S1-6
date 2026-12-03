import { useDraftWarning } from './useDraftWarning';
import { hostedEditor } from './hosted';
import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ElementSelection } from './PageComposer';

export const textLimit = (element: ElementSelection) =>
  element.field === 'button' ? 60 : element.field === 'title' ? 160 : 1200;
export type InlineText = { target: HTMLElement; element: ElementSelection; section: string; initial: string };

/** A plain text surface keeps nested highlights, links and icons in React.
 * Confirm once to make the entire typing session a single undo step. */
export function CanvasText({ item, close }: { item: InlineText; close: (text?: string) => void }) {
  const input = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(item.initial);
  useDraftWarning(hostedEditor && text !== item.initial);
  const frame = item.target.ownerDocument.defaultView?.frameElement as HTMLIFrameElement | null;
  // In a magnified preview the edges of a dialog inside the frame can be
  // outside the visible pane. Use the same host dialog as WebKit in that case.
  const pane = frame?.closest<HTMLElement>('.editor-preview-host');
  const clipped = frame && pane && frame.getBoundingClientRect().width > pane.clientWidth + 1;
  const host = frame?.hasAttribute('data-host-input') || clipped ? frame : null;
  const doc = host?.ownerDocument ?? item.target.ownerDocument;
  const view = doc.defaultView!;
  const target = item.target.getBoundingClientRect();
  const scale = host ? host.getBoundingClientRect().width / host.offsetWidth : 1;
  const rect = {
    width: target.width * scale,
    left: (host?.getBoundingClientRect().left ?? 0) + target.left * scale,
    top: (host?.getBoundingClientRect().top ?? 0) + target.top * scale,
  };
  const width = Math.min(view.innerWidth - 32, Math.max(320, Math.min(640, rect.width + 32)));
  useLayoutEffect(() => {
    const dialog = input.current?.closest('dialog');
    dialog?.showModal();
    input.current?.select();
    return () => {
      dialog?.close();
      if (host) {
        host.closest<HTMLElement>('.editor-preview-host')?.focus({ preventScroll: true });
        return;
      }
      item.target.ownerDocument
        .querySelector<HTMLButtonElement>('.canvas-move-handle')
        ?.focus({ preventScroll: true });
    };
  }, []);
  // Use the active document’s viewport, including when WebKit needs the host.
  return createPortal(
    <dialog
      className="canvas-text-edit"
      aria-label="Edit selected text"
      onKeyDown={(event) => {
        if (event.key !== 'Tab') return;
        const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('textarea, button'));
        const index = controls.indexOf(event.currentTarget.ownerDocument.activeElement as HTMLElement);
        event.preventDefault();
        controls[(index + (event.shiftKey ? -1 : 1) + controls.length) % controls.length]?.focus();
      }}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      style={{
        width,
        left: Math.max(16, Math.min(rect.left, view.innerWidth - width - 16)),
        top: Math.max(12, Math.min(rect.top - 22, view.innerHeight - 235)),
      }}
    >
      <div className="canvas-text-body">
        <label>
          Edit text
          <textarea
            ref={input}
            maxLength={textLimit(item.element)}
            value={text}
            rows={3}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                close(text);
              }
            }}
          />
        </label>
        <div>
          <span>
            {text.length} / {textLimit(item.element)}
          </span>
          <button type="button" onClick={() => close()}>
            Cancel
          </button>
          <button type="button" className="canvas-apply" onClick={() => close(text)}>
            Apply
          </button>
        </div>
      </div>
    </dialog>,
    doc.body,
  );
}
