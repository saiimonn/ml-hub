import ModelsPage, { type CatalogProps } from "@/app/features/models-page/models-page";

export default function Catalog({ searchParams }: CatalogProps) {
  return <ModelsPage filter="analytical" searchParams={searchParams} />;
}
