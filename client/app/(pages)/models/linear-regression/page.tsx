import Lesson from "@/app/features/algorithms/lesson";
import Regression from "@/app/features/linear-regression/regression";

export const metadata = { title: "Linear regression · ML Hub" };

export default function Page() {
  return (
    <Lesson
      title="Linear regression"
      intro="Fit a straight line to a set of points. Drag a point to see how the line and its prediction change."
      steps={[
        "Each dot pairs an input X with an observed number Y. A candidate line predicts Y by multiplying X by a slope and adding an intercept.",
        "Measure each vertical gap between the observed and predicted values. This signed error is called a residual.",
        "Square each residual and add the squares. The fitted line has the smallest possible sum. This demo solves for its slope and intercept directly.",
        "Pick a new X and read the predicted Y from the line. The slope tells you how much that prediction changes for one extra unit of X.",
      ]}
      uses="Estimate a continuous quantity when the trend is roughly straight. For example, estimate a print job’s cost from its page count, with the intercept representing a fixed setup fee."
      limits="A single line misses curves. Outliers can pull the line toward them, and predictions far beyond the sample can be unreliable. A strong fit alone cannot establish cause and effect."
      tryThis="Choose Rising, then add the outlier. Watch the slope flatten and the average error grow. Switch to Curved to see why even a clear pattern can have a low R²."
    >
      <Regression />
    </Lesson>
  );
}
