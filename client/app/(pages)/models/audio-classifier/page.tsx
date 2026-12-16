import Link from "next/link";
import AudioClassifier from "@/app/features/audio-classifier/audio-classifier";

export default function AudioClassifierPage() {
  return (
    <main className="wrap workspace">
      <header>
        <Link href="/models">← Model library</Link>
        <h1>Audio classifier</h1>
        <p>
          Teach the model to tell two sounds apart. Use the starter chimes or
          record your own. Audio stays in this tab and clears when you leave.
        </p>
      </header>
      <AudioClassifier />
    </main>
  );
}
