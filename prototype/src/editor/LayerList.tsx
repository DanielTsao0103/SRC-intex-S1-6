import type { ElementSelection } from './PageComposer';
import { EditorIcon } from './EditorIcon';

export function layerName(item: ElementSelection) {
  return item.label || item.text.trim().slice(0, 65) || item.id;
}

export function LayerList({
  items,
  selected,
  choose,
  disabled,
}: {
  items: ElementSelection[];
  selected: string[];
  choose: (item: ElementSelection) => void;
  disabled: boolean;
}) {
  return (
    <ul className="section-layers" aria-label="Section layers">
      {items.map((item) => {
        const label = layerName(item);
        const kind = item.kind === 'image' ? 'image' : item.kind === 'decoration' ? 'layers' : 'text';
        return (
          <li key={item.id}>
            <button
              type="button"
              disabled={disabled}
              title={item.screenReaderOnly ? label + ' (screen readers only)' : label}
              aria-pressed={selected.includes(item.id)}
              onClick={() => choose(item)}
            >
              <EditorIcon name={item.screenReaderOnly ? 'audio' : kind} size={14} />
              <span>{label}</span>
              {item.screenReaderOnly && <span className="visually-hidden">Screen readers only</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
