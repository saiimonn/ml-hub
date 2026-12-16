import Link from "next/link";
import Detector from "@/app/features/object-detection/detector";

export default function ObjectDetectionPage() {
  return (
    <main className="wrap workspace">
      <header>
        <Link href="/models">← Model library</Link>
        <h1>Object detection</h1>
        <p>
          Find everyday objects in a photo or live camera feed. Images stay on
          your device.
        </p>
      </header>
      <Detector />
    </main>
  );
}
