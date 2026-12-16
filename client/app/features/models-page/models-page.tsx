import { Suspense } from "react";
import { connection } from "next/server";
import Library, { ModelRows } from "./library";
import RetryAnalysis from "./retry-analysis";
import { GetModels } from "./api/models-page.api";

interface ModelsPageProps {
  filter?: "analytical" | "trainable";
}

const localModels = [
  {
    id: "object-detection",
    name: "Object detection",
    description: "Locate objects in photos or live video",
    category: "analytical",
  },
  {
    id: "sign-language",
    name: "ASL fingerspelling",
    description: "Spell a message with hand signs",
    category: "analytical",
  },
  {
    id: "gesture-classifier",
    name: "Gesture classifier",
    description: "Train your camera to recognize hand poses",
    category: "trainable",
  },
  {
    id: "image-classifier",
    name: "Image classifier",
    description: "Train with your own photos",
    category: "trainable",
  },
  {
    id: "digit-recognition",
    name: "Digit recognition",
    description: "Draw a digit and compare predictions",
    category: "analytical",
  },
];

async function AnalysisModels({ filter }: ModelsPageProps) {
  await connection();
  try {
    const remote = await GetModels();
    return (
      <ModelRows
        models={remote.filter((model) => !filter || model.category === filter)}
      />
    );
  } catch {
    return <RetryAnalysis />;
  }
}

export default function ModelsPage({ filter }: ModelsPageProps) {
  return (
    <main className="wrap catalog">
      <Library
        filter={filter}
        models={localModels.filter(
          (model) => !filter || model.category === filter,
        )}
      >
        {filter !== "trainable" && (
          <Suspense
            fallback={
              <p className="catalog-status" role="status">
                Loading server models…
              </p>
            }
          >
            <AnalysisModels filter={filter} />
          </Suspense>
        )}
      </Library>
    </main>
  );
}
