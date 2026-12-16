import Nav from "@/app/components/nav";
import DigitPad from "@/app/features/digits/digit-pad";

export default function DigitRecognitionPage() {
  return (
    <main className="mx-auto max-w-6xl px-8 py-4">
      <Nav />
      <header className="my-8 text-center">
        <h1 className="text-4xl font-black tracking-tight">
          Digit Recognition
        </h1>
        <p className="mt-3 text-neutral-600 dark:text-neutral-300">
          Draw a single digit from 0 to 9. The model reads your strokes in this
          browser.
        </p>
      </header>
      <DigitPad />
    </main>
  );
}
