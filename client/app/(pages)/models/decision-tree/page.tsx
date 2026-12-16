import Link from "next/link";
import Playground from "@/app/features/decision-tree/playground";

export default function DecisionTreePage() {
  return (
    <main className="wrap workspace">
      <header>
        <Link href="/models">← Model library</Link>
        <h1>Decision tree</h1>
        <p>
          Train on a table, change a value and follow the rules behind the
          prediction. Your data stays in this tab until you leave or reload.
        </p>
      </header>
      <Playground />
    </main>
  );
}
