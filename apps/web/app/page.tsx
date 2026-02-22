import { Card, Badge } from '../components/ui';

const featured = [
  { title: 'Atlas Rebrand', tag: 'branding', year: 2025 },
  { title: 'Pulse Event Campaign', tag: 'campaign', year: 2024 },
  { title: 'Nori Packaging', tag: 'print', year: 2026 }
];

export default function HomePage() {
  return (
    <main className="container">
      <h1>Collin Studio Portfolio</h1>
      <p>Designer-first Präsentation mit schnellen Filtern und starkem visuellen Raster.</p>
      <section className="grid grid-3">
        {featured.map((item) => (
          <Card key={item.title}>
            <h3>{item.title}</h3>
            <p><Badge>{item.tag}</Badge> · {item.year}</p>
          </Card>
        ))}
      </section>
    </main>
  );
}
