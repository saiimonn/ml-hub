import Nav from "@/app/components/nav";
import GestureClassifier from "@/app/features/gesture-classifier/gesture-classifier";

export default function GesturePage() {
  return (
    <main className="mx-auto max-w-6xl px-8 py-4">
      <Nav />
      <header className="my-8 text-center">
        <h1 className="text-4xl font-black tracking-tight">
          Gesture Classifier
        </h1>
        <p className="mt-3 text-neutral-600 dark:text-neutral-300">
          Teach the camera to recognize static hand poses. Training stays in
          this tab.
        </p>
      </header>
      <GestureClassifier />
    </main>
  );
}
