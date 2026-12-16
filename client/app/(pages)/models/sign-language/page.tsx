import Link from "next/link";
import Composer from "@/app/features/sign-language/composer";

export default function SignLanguagePage() {
  return (
    <main className="wrap workspace">
      <header>
        <Link href="/models">← Model library</Link>
        <h1>ASL fingerspelling</h1>
        <p>
          Hold a letter for about a second to add it. Lower your hand briefly
          between repeated letters. This tool spells words one letter at a time.
        </p>
      </header>
      <Composer />
    </main>
  );
}
