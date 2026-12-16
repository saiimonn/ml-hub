import { connection } from "next/server";
import Nav from "@/app/components/nav";
import ModelCard from "./components/modelCard";
import { GetModels } from "./api/models-page.api";

interface ModelsPageProps {
  filter?: "analytical" | "trainable";
}

const ModelsPage = async({ filter }: ModelsPageProps) => {
  let unavailable = false;
  const models = [];
  if (filter !== "trainable") models.push({
    id: "object-detection",
    name: "Object Detection",
    description: "Locate everyday objects in a photo or live camera feed with labeled boxes and confidence scores.",
    version: "1.0",
    category: "analytical",
    type: "Vision",
    inputType: "image",
    outputType: "detections",
  });
  if (filter !== "trainable") {
    models.push({
      id: "sign-language",
      name: "ASL Fingerspelling",
      description: "Spell a message with one hand using 24 static ASL letters and an editable keyboard.",
      version: "1.0",
      category: "analytical",
      type: "Vision",
      inputType: "camera",
      outputType: "text",
    });
    await connection();
    try {
      const remote = await GetModels();
      models.push(...remote.filter(model => !filter || model.category === filter));
    } catch {
      unavailable = true;
    }
  }
  if (filter !== "analytical") models.push({
    id: "gesture-classifier",
    name: "Gesture Classifier",
    description: "Teach your camera to recognize custom hand poses using live examples.",
    version: "1.0",
    category: "trainable",
    type: "Vision",
    inputType: "camera",
    outputType: "classification",
  });
  if (filter !== "analytical") models.push({
    id: "image-classifier",
    name: "Image Classifier",
    description: "Teach a model to recognize your own categories using photos or a webcam.",
    version: "1.0",
    category: "trainable",
    type: "Vision",
    inputType: "image",
    outputType: "classification",
  });
  
  if (filter !== "trainable") models.push({
    id: "digit-recognition",
    name: "Digit Recognition",
    description: "Draw a handwritten digit and watch a neural network score all ten possibilities.",
    version: "1.0",
    category: "analytical",
    type: "Vision",
    inputType: "drawing",
    outputType: "classification",
  });

  const headerContent = {
    analytical: {
      title: "Analytical Models",
      desc: "Ready-to-use computer vision and data processing tools."
    },
    trainable: {
      title: "Trainable Models",
      desc: "Machine learning models that are available for training and experimenting."
    },
    all: {
      title: "Model Hub",
      desc: "Explore every AI and Machine Learning tools/models offered."
    }
  };

  const currentHeader = filter ? headerContent[filter] : headerContent.all;

  return (
    <div className="max-w-7xl mx-auto px-8 py-4 relative z-10">
      <Nav />
      <header className="mb-12 text-center">
        <h1 className="text-4xl font-black tracking-tight text-neutral-900 dark:text-white mb-4">
          {currentHeader.title}
        </h1>
        <p className="text-neutral-500 dark:text-neutral-400 max-w-2xl mx-auto text-lg">
          {currentHeader.desc}
        </p>
      </header>

      {unavailable && (
        <p role="status" className="mb-6 text-center">
          Some server models are unavailable. Refresh to try again.
        </p>
      )}
      {models.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {models.map((model) => (
            <ModelCard
              key={model.id}
              id={model.id}
              name={model.name}
              desc={model.description}
              version={model.version}
              type={model.type}
            />
          ))}
        </div>
      ) : unavailable ? null : (
        <div className="text-center py-20 border-2 border-dashed border-neutral-200 dark:border-neutral-800 rounded-3xl">
          <p className="text-neutral-500 italic">No models found in this category yet.</p>
        </div>
      )}
    </div>
  );
};

export default ModelsPage;