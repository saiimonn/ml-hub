export const views = {
  all: "All",
  analytical: "Explore",
  trainable: "Train",
  visualize: "Visualize",
};
export type View = keyof typeof views;

type LocalModel = {
  id: string;
  name: string;
  description: string;
  inputs: string[];
  category: "analytical" | "trainable";
  visualize?: boolean;
};

export const algorithms: LocalModel[] = [
  {
    id: "algorithm-comparison",
    name: "Algorithm comparison",
    description: "Find where two classifiers disagree on the same data",
    inputs: ["Points", "CSV"],
    category: "trainable",
  },
  {
    id: "linear-regression",
    name: "Linear regression",
    description: "Move a point and see what pulls the fitted line off course",
    inputs: ["Points", "CSV"],
    category: "trainable",
  },
  {
    id: "gradient-descent",
    name: "Gradient descent",
    description: "Follow an optimizer down a 3D loss surface",
    inputs: ["Parameters"],
    category: "analytical",
  },
  {
    id: "knn",
    name: "K-nearest neighbors",
    description: "Move a query and see its nearest neighbors vote",
    inputs: ["Points"],
    category: "analytical",
  },
  {
    id: "k-means",
    name: "K-means clustering",
    description: "Watch points form clusters as their centers move",
    inputs: ["Points"],
    category: "trainable",
  },
  {
    id: "random-forest",
    name: "Random forest",
    description: "Compare one tree with a vote across many trees",
    inputs: ["CSV"],
    category: "trainable",
  },
];

export const localModels: LocalModel[] = [
  ...algorithms.map(item => ({ ...item, visualize: true })),
  {
    id: "network-playground",
    name: "Neural network playground",
    description: "Train a network and watch its decision boundary change",
    inputs: ["Points"],
    category: "trainable",
    visualize: true,
  },
  {
    id: "embedding-explorer",
    name: "Embedding explorer",
    description: "Find related sentences and compare their positions on a map",
    inputs: ["Text"],
    category: "analytical",
    visualize: true,
  },
  {
    id: "audio-classifier",
    name: "Audio classifier",
    description: "Teach a model to distinguish two sounds",
    inputs: ["Audio"],
    category: "trainable",
    visualize: true,
  },
  {
    id: "decision-tree",
    name: "Decision tree",
    description: "Train on tabular data and trace the rules behind a prediction",
    inputs: ["CSV"],
    category: "trainable",
    visualize: true,
  },
  {
    id: "sentiment-analysis",
    name: "Sentiment analysis",
    description: "See how phrases change a review’s tone",
    inputs: ["Text"],
    category: "analytical",
    visualize: true,
  },
  {
    id: "digit-recognition",
    name: "Digit recognition",
    description: "Draw a digit and inspect the neural network",
    inputs: ["Sketch"],
    category: "analytical",
    visualize: true,
  },
  {
    id: "object-detection",
    name: "Object detection",
    description: "Locate objects in photos or live video",
    inputs: ["Photo", "Camera"],
    category: "analytical",
  },
  {
    id: "text-classifier",
    name: "Text classifier",
    description: "Train on labeled messages and save your projects",
    inputs: ["Text", "CSV"],
    category: "trainable",
  },
  {
    id: "sign-language",
    name: "ASL fingerspelling",
    description: "Spell a message with hand signs",
    inputs: ["Camera"],
    category: "analytical",
  },
  {
    id: "gesture-classifier",
    name: "Gesture classifier",
    description: "Train your camera to recognize hand poses",
    inputs: ["Camera"],
    category: "trainable",
  },
  {
    id: "image-classifier",
    name: "Image classifier",
    description: "Train with your own photos",
    inputs: ["Photo", "Camera"],
    category: "trainable",
  },
];

export function catalog(view: View, requested?: string) {
  const entries = localModels.filter((model) =>
    view === "visualize" ? model.visualize : view === "all" || model.category === view,
  );
  const inputs = [...new Set(entries.flatMap((model) => model.inputs))].sort();
  const input = requested && inputs.includes(requested) ? requested : "";
  const models = entries
    .filter((model) => !input || model.inputs.includes(input))
    .map((model) =>
      view === "visualize" && model.id === "digit-recognition"
        ? { ...model, href: "/models/digit-recognition#network", name: "Neural network visualizer" }
        : model,
    );
  const includeServer =
    (view === "all" || view === "analytical") &&
    (!input || input === "Photo" || input === "Camera");
  return { models, inputs, input, includeServer };
}

export function viewLink(view: View, input: string) {
  const path = view === "all" ? "/models" : "/models/" + view;
  return input && catalog(view, input).input
    ? path + "?input=" + encodeURIComponent(input)
    : path;
}

export const examples = [
  ...localModels.filter((model) => model.id === "sentiment-analysis" || model.id === "digit-recognition"),
  {
    id: "edge-detector",
    name: "Edge detector",
    description: "Trace outlines in a photo",
  },
  {
    id: "color-analyzer",
    name: "Color analyzer",
    description: "Measure the share of each color",
  },
  {
    id: "color-detector",
    name: "Color detector",
    description: "Track a color on camera",
  },
  ...localModels.filter((model) => model.id === "image-classifier"),
];
