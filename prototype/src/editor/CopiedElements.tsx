import type { SectionData } from './model';
import './copiedElements.css';

/** Copies have their own editable text, link and layout. Keep them in flow so
 * that a narrow viewport never stacks a duplicate on top of the original. */
export function CopiedElements({ section }: { section: SectionData }) {
  const copies = Object.entries(section.elements ?? {}).filter(([, value]) => value.copy);
  if (!copies.length) return null;
  return (
    <div className="cms-copies">
      {copies.map(([id, value]) => {
        const props = { 'data-edit-id': id, 'data-edit-kind': 'text' };
        return value.copy === 'link'
          ? <a key={id} {...props} href={value.href}>{value.text}</a>
          : <p key={id} {...props}>{value.text}</p>;
      })}
    </div>
  );
}
