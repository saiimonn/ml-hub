import Lesson from "@/app/features/algorithms/lesson";
import Clustering from "@/app/features/k-means/clustering";

export default function KMeansPage() {
  return (
    <Lesson
      title="K-means clustering"
      intro="Group nearby points without labels. Step through one decision at a time or run until the centers settle."
      steps={[
        "Choose K, the number of groups. This demo starts with the first K points as centers, also called centroids.",
        "Assign each point to its nearest center by straight-line distance. A tie goes to the lower-numbered group.",
        "Move each center to the average X and Y of its members. An empty group keeps its previous center.",
        "Repeat until assignments or centers stop changing. Inertia sums the squared distance from each point to its assigned center.",
      ]}
      uses="Find compact groups in numeric data, such as products with similar prices and sales volumes. Scale each feature first so large units don’t dominate distances."
      limits="You choose K. Starting points can change the result, outliers pull centers away, and curved groups often split poorly. Lower inertia alone doesn’t tell you which K is best."
      tryThis="Run with three groups, then switch to four and run again. Which cloud splits? Move a point into a far corner and see how the nearest center shifts."
    >
      <Clustering />
    </Lesson>
  );
}
