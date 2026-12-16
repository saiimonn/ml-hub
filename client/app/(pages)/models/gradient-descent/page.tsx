import Lesson from "@/app/features/algorithms/lesson";
import Descent from "@/app/features/gradient-descent/descent";

export const metadata = { title: "Gradient descent · ML Hub" };

export default function Page() {
  return (
    <Lesson
      title="Gradient descent"
      intro="Move downhill on a loss surface. Adjust the learning rate to see when a step helps and when it overshoots."
      steps={[
        "A model’s loss measures how poorly it fits its data. Here two adjustable parameters, X and Y, determine the height of a demonstration surface. Lower is better.",
        "At the current point, calculate how quickly loss increases along each axis. These two slopes form the gradient.",
        "Multiply both slopes by the learning rate and subtract them from the current coordinates. That moves against the gradient.",
        "Repeat until the gradient is tiny. This demo also stops after 200 steps or if the point leaves the plot.",
      ]}
      uses="Train models with differentiable loss functions, from linear regression to neural networks. Gradient descent is an optimizer that adjusts model parameters."
      limits="Oversized steps can bounce or diverge. Small steps can take a long time. A flat gradient can indicate a saddle point or a local minimum, so stopping does not guarantee the best solution."
      tryThis="On Valley, compare rates 0.10 and 0.30 from the same starting point. Watch Y switch sides and the loss grow at the larger rate. Then try Twin wells with X set to zero."
    >
      <Descent />
    </Lesson>
  );
}
