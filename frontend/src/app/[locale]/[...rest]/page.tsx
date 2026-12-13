import { notFound } from "next/navigation";

// An address that matches no page (/ar/a/b) shows our own not-found page, inside the site's layout.
export default function UnknownPage(): never {
  notFound();
}
