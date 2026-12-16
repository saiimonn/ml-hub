import Link from "next/link";
import Playground from "@/app/features/network-playground/playground";

export default function NetworkPlaygroundPage() {
  return (
    <main className="wrap workspace max-w-[1250px] max-[960px]:max-w-[650px]">
      <header>
        <Link href="/models">← Model library</Link>
        <h1>Neural network playground</h1>
        <p>
          Start training to see how a network learns to separate circles from
          diamonds. Everything runs in your browser.
        </p>
      </header>
      <Playground />
    </main>
  );
}
