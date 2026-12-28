import { notFound } from "next/navigation";

/** An address that doesn't exist: the site's own 404 page instead of Next's bare one. */
export default function UnknownPage() {
    notFound();
}
