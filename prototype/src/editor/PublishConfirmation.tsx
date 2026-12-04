import { useEffect, useId, useRef, type ReactNode } from 'react';

export function PublishConfirmation({ title, unsaved, children, onCancel, onPublish }: {
  title: string;
  unsaved: boolean;
  children: ReactNode;
  onCancel: () => void;
  onPublish: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return <dialog ref={dialog} className="editor-publish-dialog" aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); onCancel(); }}>
    <h2 id={titleId}>{title}</h2>
    {unsaved && <p>Your unsaved edits will be saved as part of publishing.</p>}
    {children}
    <p>After the live update is verified, you’ll go to the public home page.</p>
    <div className="arrange-buttons">
      <button type="button" className="button-secondary" autoFocus onClick={onCancel}>Back to editor</button>
      <button type="button" onClick={onPublish}>{unsaved ? 'Confirm save and publish' : 'Confirm publish'}</button>
    </div>
  </dialog>;
}
