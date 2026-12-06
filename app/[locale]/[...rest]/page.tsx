import { notFound } from "next/navigation";

// Any unknown address under /ru, /en or /it: show that language's 404 page inside the site layout,
// so it has the header, footer and the right <html lang>.
export default function UnknownPage() {
  notFound();
}
