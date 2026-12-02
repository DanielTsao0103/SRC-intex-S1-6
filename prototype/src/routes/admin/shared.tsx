import { cloneElement, useId, type ReactElement, type ReactNode, type Ref } from 'react';
import type { HistoryLine } from '../../fixtures/admin';
export function Title({ children }: { children: ReactNode }) { return <h1 tabIndex={-1}>{children}</h1>; }
export function Panel({ title, children, headingRef }: { title: string; children: ReactNode; headingRef?: Ref<HTMLHeadingElement> }) { return <section className="admin-panel"><h2 ref={headingRef} tabIndex={-1}>{title}</h2>{children}</section>; }
export function Control({ label, children }: { label: string; children: ReactElement<{ id?: string }> }) {
  const generatedId = useId();
  const id = children.props.id ?? generatedId;
  return <div className="admin-control"><label htmlFor={id}>{label}</label>{cloneElement(children, { id })}</div>;
}
export function timestamp(value: string): string { return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(value)) + ' UTC'; }
export function History({ items }: { items: HistoryLine[] }) {
  return items.length ? <ol className="admin-history">{items.map((item, index) => <li key={index}><strong>{item.action}</strong><br />{item.actor} · <time dateTime={item.at}>{timestamp(item.at)}</time></li>)}</ol> : <p>No demo changes yet.</p>;
}
export function Table({ caption, headings, children }: { caption: string; headings: string[]; children: ReactNode }) {
  return <div className="admin-table-scroll" role="region" aria-label={caption} tabIndex={0}><table><caption>{caption}</caption><thead><tr>{headings.map(heading => <th key={heading} scope="col">{heading}</th>)}</tr></thead><tbody>{children}</tbody></table></div>;
}
