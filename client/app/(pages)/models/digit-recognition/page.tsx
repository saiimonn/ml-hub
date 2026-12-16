import Link from "next/link";
import DigitPad from "@/app/features/digits/digit-pad";

export default function DigitRecognitionPage() {
  return (
    <main className="wrap workspace">
      <header>
        <Link href="/models">← Model library</Link>
        <h1>Digit recognition</h1>
        <p>
          Draw one digit or try an example. See how 784 pixels pass through 96
          hidden neurons to score 10 digits in your browser.
        </p>
      </header>
      <DigitPad />
    </main>
  );
}
