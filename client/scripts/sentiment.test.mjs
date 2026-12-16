import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, reviewLimit } from "../app/features/sentiment/model.ts";

test("removing not reverses the phrase-aware example but not the baseline", () => {
  const review = "Beautiful visuals, but the story was not good.";
  const edited = review.replace("not ", "");
  assert.equal(analyze(review).verdict, "Negative");
  assert.equal(analyze(edited).verdict, "Positive");
  assert.equal(analyze(review, false).positive, analyze(edited, false).positive);
  assert.equal(analyze(review).contributions[0].text, "not good");
});

test("negation includes common intensifiers, contractions and never", () => {
  for (const text of ["not very good", "never good", "isn’t really good", "NOT GOOD!"]) {
    assert.equal(analyze(text).verdict, "Negative");
  }
  assert.equal(analyze("not very bad").verdict, "Positive");
  assert.equal(analyze("Not. Good!").verdict, "Positive");
  assert.equal(analyze("I loved every minute.").verdict, "Positive");
  assert.equal(analyze("I hated every minute.").verdict, "Negative");
  assert.equal(analyze("I never loved the movie.").verdict, "Negative");
  assert.equal(analyze("I never hated the acting.").verdict, "Positive");
});

test("empty and unknown inputs give no verdict, balanced clues give mixed", () => {
  for (const text of ["", "  ", "何", "the movie was beige", "x".repeat(reviewLimit) + " good"]) {
    assert.equal(analyze(text), null);
  }
  assert.equal(analyze("good bad").verdict, "Mixed");
});

test("only distinct weighted clues contribute to the displayed score", () => {
  const { contributions, positive } = analyze("good, good, never boring");
  assert.equal(contributions.filter((c) => c.text === "good").length, 1);
  const sum = contributions.reduce((s, c) => s + c.weight, 0);
  assert.ok(Math.abs(positive - 1 / (1 + Math.exp(-sum))) < 1e-12);
});
