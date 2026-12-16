import Link from "next/link";
import TextClassifier from "@/app/features/text-classifier/text-classifier";

export default function TextClassifierPage() {
  return (
    <main className="wrap workspace">
      <header>
        <Link href="/models">← Model library</Link>
        <h1>Text classifier</h1>
        <p>
          Sort support messages or teach your own categories. Training runs in
          your browser. Save a project here to keep your work on this device.
        </p>
      </header>
      <TextClassifier />
    </main>
  );
}
