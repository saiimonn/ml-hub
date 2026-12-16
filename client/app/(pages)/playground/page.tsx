import Playground from "@/app/features/landing-page/playground";

export default async function Page({ searchParams }: {
  searchParams: Promise<{ sample?: string; split?: string }>;
}) {
  const { sample, split } = await searchParams;
  const position = Number(split);
  return <Playground file={sample} split={Number.isInteger(position) && position >= 0 && position <= 100 ? position : 50} />;
}

export const metadata = { title: "Workbench · ML Hub" };
