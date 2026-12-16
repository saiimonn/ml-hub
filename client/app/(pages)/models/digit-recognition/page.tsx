import Link from "next/link";
import DigitPad from "@/app/features/digits/digit-pad";

export default function DigitRecognitionPage() {
  return (
    <main className="wrap workspace">
      <header>
        <Link href="/models">← Model library</Link>
        <h1>Digit recognition</h1>
        <p>
          Draw a single digit from 0 to 9. The model reads your strokes in this
          browser.
        </p>
      </header>
      <DigitPad />
    </main>
  );
}
