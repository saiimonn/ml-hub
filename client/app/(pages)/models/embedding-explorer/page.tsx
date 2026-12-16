import Link from "next/link";
import Explorer from "@/app/features/embedding-explorer/explorer";

export const metadata = { title: "Embedding explorer · ML Hub" };

export default function Page() {
  return (
    <main className="wrap workspace">
      <header>
        <Link href="/models">← Model library</Link>
        <h1>Embedding explorer</h1>
        <p>Find related sentences even when the words differ. This small English model covers travel, food and music. Searches stay in your browser.</p>
      </header>
      <Explorer />
    </main>
  );
}
