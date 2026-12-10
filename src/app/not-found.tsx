import Link from "next/link";
export default function NotFound() {
  return (
    <main className="not-found">
      <h1>Esta página no está disponible.</h1>
      <p>Regresa al estudio para seguir explorando.</p>
      <Link className="button button-primary" href="/analisis/">
        Volver al resumen
      </Link>
    </main>
  );
}
