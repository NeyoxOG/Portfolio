import type { ReactNode } from 'react';

export function Card({ children }: { children: ReactNode }) { return <div className="card">{children}</div>; }
export function Button({ children, href }: { children: ReactNode; href?: string }) {
  return href ? <a className="btn" href={href}>{children}</a> : <button className="btn">{children}</button>;
}
export function Badge({ children }: { children: ReactNode }) { return <span className="badge">{children}</span>; }
