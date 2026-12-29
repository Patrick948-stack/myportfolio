import { notFound } from "next/navigation";

// Catches every address no other page answers, so the 404 comes in this language.
export default function Missing() {
  notFound();
}
