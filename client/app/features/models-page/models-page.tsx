import { Suspense } from "react";
import { connection } from "next/server";
import Library, { ModelRows } from "./library";
import RetryAnalysis from "./retry-analysis";
import { GetModels } from "./api/models-page.api";
import { catalog, examples, type View } from "./catalog";

export interface CatalogProps {
  searchParams: Promise<{ input?: string }>;
}

async function AnalysisModels({ input }: { input: string }) {
  await connection();
  try {
    const remote = await GetModels();
    const models = remote.flatMap((model) => {
      const kind = model.outputType === "camera" ? "Camera" : "Photo";
      if (input && input !== kind) return [];
      const entry = examples.find((item) => item.id === model.id) ?? model;
      return [{ ...entry, inputs: [kind], remote: true }];
    });
    return <ModelRows models={models} />;
  } catch {
    return <RetryAnalysis />;
  }
}

export default async function ModelsPage({
  filter = "all",
  searchParams,
}: CatalogProps & { filter?: View }) {
  const { models, inputs, input, includeServer } = catalog(filter, (await searchParams).input);
  return (
    <main className="wrap catalog">
      <Library filter={filter} models={models} inputs={inputs} input={input}>
        {includeServer && (
          <Suspense
            key={input}
            fallback={
              <p className="catalog-status" role="status">
                Loading server models…
              </p>
            }
          >
            <AnalysisModels input={input} />
          </Suspense>
        )}
      </Library>
    </main>
  );
}
