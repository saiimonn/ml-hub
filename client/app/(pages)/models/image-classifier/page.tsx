import Nav from "@/app/components/nav";
import Workspace from "@/app/features/classifier/workspace";

export default function ClassifierPage() {
  return (
    <main className="mx-auto max-w-6xl px-8 py-4">
      <Nav />
      <header className="my-8 text-center">
        <h1 className="text-4xl font-black tracking-tight">Image Classifier</h1>
        <p className="mt-3 text-neutral-600 dark:text-neutral-300">
          Name your classes, add examples and train in this tab. Your images
          stay on this device.
        </p>
      </header>
      <Workspace />
    </main>
  );
}
