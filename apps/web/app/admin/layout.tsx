import type { ReactNode } from 'react';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <main className="container">
      <nav className="nav">
        <a href="/admin">Dashboard</a>
        <a href="/admin/projects">Projekte</a>
        <a href="/admin/media">Medien</a>
        <a href="/admin/settings">Customization</a>
      </nav>
      {children}
    </main>
  );
}
