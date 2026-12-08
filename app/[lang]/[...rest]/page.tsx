import { notFound } from "next/navigation";
// Any unknown path under /en or /es renders the localized 404.
export default function Rest() { notFound(); }
