import Link from "next/link";
import ReviewLab from "@/app/features/sentiment/review-lab";
import { trainingSize } from "@/app/features/sentiment/model";

export const metadata = {
  title: "Sentiment analysis · ML Hub",
  description: "Experiment with how words and phrases affect a review’s sentiment.",
};

export default function SentimentPage() {
  return (
    <main className="wrap workspace">
      <header>
        <Link href="/models">← Model library</Link>
        <h1>Sentiment analysis</h1>
        <p>
          Explore a small English model trained on {trainingSize} sample reviews.
          It can miss sarcasm and unfamiliar words. Text stays in this tab.
        </p>
      </header>
      <ReviewLab />
    </main>
  );
}
