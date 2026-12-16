import Nav from "@/app/components/nav";
import Composer from "@/app/features/sign-language/composer";

export default function SignLanguagePage() {
  return (
    <main className="mx-auto max-w-6xl px-8 py-4">
      <Nav />
      <header className="mx-auto my-6 max-w-2xl text-center">
        <h1 className="text-4xl font-black tracking-tight">
          ASL Fingerspelling
        </h1>
        <p className="mt-3 text-neutral-600 dark:text-neutral-300">
          Hold a letter for about a second to add it. Lower your hand briefly
          between repeated letters. This tool spells words one letter at a time.
        </p>
      </header>
      <Composer />
    </main>
  );
}
