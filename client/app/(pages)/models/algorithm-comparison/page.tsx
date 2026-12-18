import Lesson from "@/app/features/algorithms/lesson";
import Compare from "@/app/features/algorithm-comparison/compare";

export default function ComparisonPage() {
  return (
    <Lesson
      title="Algorithm comparison"
      intro="Train two classifiers on the same points. Move the diamond to compare their predictions."
      steps={[
        "Start with a sample or import two numeric features and a class label. The split reserves about one in five rows from each class for testing, with at least one per class.",
        "Both models learn from the same remaining points. Neighbor votes form local boundaries. Trees make straight cuts, and a forest combines nine trees.",
        "Each map shows the training points and the predicted class at every whole-number coordinate. The diamond asks both models the same question without changing the training data.",
        "Test accuracy counts correct predictions on the reserved rows. Agreement counts matching answers, including cases where both models are wrong.",
      ]}
      uses="Compare how classifiers handle rings, separated groups or overlapping regions. Select the same method twice to isolate the effect of one setting."
      limits="A single split can give a misleading score, especially with few test rows or uneven classes. Repeated tuning on these rows can overstate performance. Check a fresh sample before drawing conclusions."
      tryThis="Choose Rings and select Find disagreement. Increase the tree’s maximum depth from 3 to 5. Does the tree change its answer at the diamond? Check whether its test accuracy changed too."
    >
      <Compare />
    </Lesson>
  );
}
