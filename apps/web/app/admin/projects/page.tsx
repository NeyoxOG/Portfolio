import { Card, Button, Badge } from '../../../components/ui';

export default function AdminProjectsPage() {
  return (
    <>
      <h1>Projektverwaltung</h1>
      <Button>Neues Projekt</Button>
      <div className="grid" style={{ marginTop: 16 }}>
        <Card>
          <h3>Atlas Rebrand</h3>
          <p><Badge>published</Badge> · <Badge>public</Badge></p>
          <p>Slug, SEO Felder, Galerie und Revisionen bearbeitbar.</p>
        </Card>
      </div>
    </>
  );
}
