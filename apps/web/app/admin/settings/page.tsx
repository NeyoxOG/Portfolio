import { Card } from '../../../components/ui';

export default function AdminSettingsPage() {
  return (
    <>
      <h1>Customization</h1>
      <div className="grid grid-3">
        <Card><h3>Branding</h3><p>Logo, Favicon, Accent, Farben, Font Presets</p></Card>
        <Card><h3>Layout</h3><p>Grid Dichte, Roundness, Spacing Presets</p></Card>
        <Card><h3>Inhalt</h3><p>Hero Texte, Social Links, Kontakt E-Mail</p></Card>
      </div>
    </>
  );
}
