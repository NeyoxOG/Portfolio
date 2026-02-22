import { Card } from '../../components/ui';

export default function ProjectIndexPage() {
  return (
    <main className="container">
      <h1>Projekte</h1>
      <div className="grid grid-3">
        {['Atlas Rebrand', 'Pulse Event Campaign', 'Nori Packaging'].map((name) => (
          <Card key={name}><a href={`/projects/${name.toLowerCase().replace(/\s+/g, '-')}`}>{name}</a></Card>
        ))}
      </div>
    </main>
  );
}
