import { NextResponse } from "next/server";
import { DOCKER_IMAGES, DOCKER_NAMESPACE, DockerImage } from "@/data/docker-images";

export const revalidate = 300;

const get = async (url: string) => {
  const res = await fetch(url, { next: { revalidate: 300 }, signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`Docker Hub returned ${res.status}`);
  return { data: await res.json(), checkedAt: Date.parse(res.headers.get("date") ?? "") || Date.now() };
};

export async function GET() {
  const results = await Promise.all(
    DOCKER_IMAGES.map(async (fallback) => {
      const base = `https://hub.docker.com/v2/repositories/${DOCKER_NAMESPACE}/${fallback.name}/`;
      try {
        const [repo, tags] = await Promise.all([
          get(base),
          get(`${base}tags/?page_size=3`).catch(() => null), // tags are optional
        ]);
        if (typeof repo.data.pull_count !== "number") throw new Error("Unexpected response");

        const image: DockerImage = {
          name: fallback.name,
          description: repo.data.description || fallback.description,
          pullCount: repo.data.pull_count,
          starCount: repo.data.star_count ?? null,
          lastUpdated: repo.data.last_updated ?? null,
          tags: tags?.data.results?.map((t: { name: string }) => t.name) ?? [],
          live: true,
        };
        return { image, checkedAt: repo.checkedAt };
      } catch (error) {
        console.error(`docker-images: ${fallback.name}`, error);
        return { image: fallback, checkedAt: null };
      }
    })
  );

  const times = results.flatMap((r) => (r.checkedAt ? [r.checkedAt] : []));
  return NextResponse.json({
    images: results.map((r) => r.image),
    syncedAt: times.length ? new Date(Math.min(...times)).toISOString() : null,
  });
}
