import Link from "next/link";
import Workspace from "@/app/features/classifier/workspace";
export default function ClassifierPage() {
  return (
    <main className="wrap workspace">
      <header>
        <Link href="/models">← Model library</Link>
        <h1>Image classifier</h1>
        <p>
          Name each class and add at least two photos. Training runs in this tab
          and your photos stay on this device.
        </p>
      </header>
      <Workspace />
    </main>
  );
}
