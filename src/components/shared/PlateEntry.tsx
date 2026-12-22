import { type FC, type ReactNode } from 'react';

interface PlateEntryProps {
  id?: string;
  title: ReactNode;
  /** Lines under the title: role, organisation, place. */
  meta?: readonly (string | undefined)[];
  aside?: ReactNode;
  children: ReactNode;
}

/** One record on the white plate. Its heading stays beside the text while you read. */
export const PlateEntry: FC<PlateEntryProps> = ({ id, title, meta = [], aside, children }) => (
  <article className="pl-entry">
    <header className="pl-entry-head">
      <h3 id={id} tabIndex={id ? -1 : undefined}>{title}</h3>
      {meta.map((line) => line && <p key={line}>{line}</p>)}
      {aside}
    </header>
    <div className="pl-entry-body">{children}</div>
  </article>
);

export const PlateList: FC<{ items?: readonly string[] }> = ({ items = [] }) => (
  <ul className="pl-list">
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);

export const PlateTags: FC<{ label: string; items?: readonly string[] }> = ({ label, items = [] }) => (
  <div className="pl-tags">
    <h4>{label}</h4>
    <ul>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  </div>
);
