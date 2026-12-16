import Nav from "@/app/components/nav";
import Detector from "@/app/features/object-detection/detector";

export default function ObjectDetectionPage() {
  return (
    <main className="mx-auto max-w-6xl px-8 py-4">
      <Nav />
      <header className="my-8 text-center">
        <h1 className="text-4xl font-black tracking-tight">Object Detection</h1>
        <p className="mt-3 text-neutral-600 dark:text-neutral-300">
          Find everyday objects in a photo or live camera feed. Images stay on
          your device.
        </p>
      </header>
      <Detector />
    </main>
  );
}
