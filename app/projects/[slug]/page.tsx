import { redirect } from "next/navigation";
import { getProjectsAction } from "@/actions/projects";

export const instant = false;

export async function generateStaticParams() {
  try {
    const res = await getProjectsAction();
    if (res.success && res.data) {
      return res.data.map((p) => ({ slug: p.slug }));
    }
  } catch (err) {
    console.error("Error in generateStaticParams for legacy projects:", err);
  }
  return [];
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  redirect(`/products/${slug}`);
}
