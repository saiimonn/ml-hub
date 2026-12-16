import Lesson from "@/app/features/algorithms/lesson";
import Playground from "@/app/features/random-forest/playground";

export default function RandomForestPage() {
  return (
    <Lesson
      title="Random forest"
      intro="Where should we have a picnic? Change the weather, watch the trees vote and pick one to see its reasoning."
      steps={[
        "Each tree draws a fresh sample of the training rows. A row can appear more than once, and some rows stay out.",
        "At every fork, the tree draws a few input columns at random. It chooses the rule that best separates the classes among those choices.",
        "Follow each tree to its final group. Its most common class gets one vote. The class with the most votes wins.",
      ]}
      uses="Use a forest to sort rows into categories when several clues work together, such as predicting which shipments may arrive late. Combining trees can soften the effect of a single unusual sample."
      limits="Trees can share the same mistakes, especially on small or biased tables. Vote counts measure agreement. Check performance on separate examples before trusting a prediction."
      tryThis="With the picnic example at 24 °C, switch Outlook from Sunny to Rain. Pick a tree whose vote changed and look for its weather rule. Resample the trees and compare the votes with the single tree."
    >
      <Playground />
    </Lesson>
  );
}
