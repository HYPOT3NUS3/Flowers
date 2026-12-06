import Link from "next/link";
// This page sits outside the [locale] layout, so it loads the styles itself.
import "./fonts.css";
import "./globals.css";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-ivory px-6 text-center">
      <div>
        <p className="label">404</p>
        <h1 lang="en" className="page-title mt-4">Page not found</h1>
        <p className="mt-4 text-graphite"><span lang="it">Pagina non trovata</span> · <span lang="ru">Страница не найдена</span></p>
        <Link href="/en" className="button-primary mt-8">
          Flowers Boutique
        </Link>
      </div>
    </main>
  );
}
