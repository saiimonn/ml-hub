import Link from "next/link";
import GestureClassifier from "@/app/features/gesture-classifier/gesture-classifier";

export default function GesturePage() {
  return (
    <main className="wrap workspace">
      <header>
        <Link href="/models">← Model library</Link>
        <h1>Gesture classifier</h1>
        <p>
          Teach the camera to recognize static hand poses. Training stays in
          this tab.
        </p>
      </header>
      <GestureClassifier />
    </main>
  );
}
