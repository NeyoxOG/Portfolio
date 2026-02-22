export default function AdminLoginPage() {
  return (
    <main className="container" style={{ maxWidth: 480 }}>
      <h1>Master Login</h1>
      <form className="grid" action="#">
        <label>E-Mail<input className="input" type="email" required /></label>
        <label>Passwort<input className="input" type="password" required /></label>
        <button className="btn" type="submit">Einloggen</button>
      </form>
    </main>
  );
}
