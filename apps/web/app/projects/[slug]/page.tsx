export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <main className="container">
      <h1>{slug.replace(/-/g, ' ')}</h1>
      <p>Projektbeschreibung, Galerie, Tools, Kunde und SEO-relevante Inhalte.</p>
    </main>
  );
}
