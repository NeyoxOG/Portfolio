import { Card } from '../../../components/ui';

export default function AdminMediaPage() {
  return (
    <>
      <h1>Medienbibliothek</h1>
      <p>Drag & Drop Upload, Tagging, Collections, Referenzsicheres Löschen.</p>
      <Card>
        <strong>Upload Pipeline</strong>
        <p>Original + Thumbnail (400px) + Medium (1200px) werden in R2 gehalten.</p>
      </Card>
    </>
  );
}
