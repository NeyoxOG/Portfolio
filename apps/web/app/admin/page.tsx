import { Card } from '../../components/ui';

export default function AdminDashboardPage() {
  return (
    <>
      <h1>Admin Dashboard</h1>
      <section className="grid grid-3">
        <Card><h3>Projekte</h3><p>3 gesamt · 1 Draft · 2 Published</p></Card>
        <Card><h3>Medien</h3><p>6 Dateien · 689 KB</p></Card>
        <Card><h3>Letzte Änderungen</h3><p>Projekt „Atlas Rebrand" aktualisiert</p></Card>
      </section>
    </>
  );
}
