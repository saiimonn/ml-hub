import Lesson from "@/app/features/algorithms/lesson";
import Knn from "@/app/features/knn/knn";

export default function KnnPage() {
  return (
    <Lesson
      title="K-nearest neighbors"
      intro="Move the query point to predict its class. Its K closest neighbors each get one vote."
      steps={[
        "Each labeled point represents an example with two features, X and Y. Both use the same 0–100 scale.",
        "Measure the distance from the query to every example. Euclidean distance follows a straight line. Manhattan distance adds the horizontal and vertical steps.",
        "Sort from nearest to farthest and keep the first K. Equal distances follow the original sample order.",
        "Choose the class with more votes. An even split gives a tie. The background repeats this calculation at every grid position.",
      ]}
      uses="Try this method on small labeled datasets where similar examples usually share a class, such as sorting flowers by petal length and width."
      limits="A feature with a large numeric range can dominate distances. Scale features first. Small K is sensitive to outliers, while large K can hide small clusters. Searching every point gets slow on large datasets."
      tryThis="Reset the example and switch to Manhattan distance. Which neighbor changes the winner? Switch back to Euclidean and choose K = 2 to see where ties appear."
    >
      <Knn />
    </Lesson>
  );
}
