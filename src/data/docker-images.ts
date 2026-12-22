export const DOCKER_NAMESPACE = "nitinpanwar6963";

export type DockerImage = {
  name: string;
  description: string;
  pullCount: number;
  starCount: number | null;
  lastUpdated: string | null;
  tags: string[];
  live: boolean;
};

const saved = (name: string, pullCount: number, description: string): DockerImage => ({
  name, pullCount, description, starCount: null, lastUpdated: null, tags: [], live: false,
});

/** Display order: first two on the top row, last three below. */
export const DOCKER_IMAGES: DockerImage[] = [
  saved("zylocloud-frontend", 878, "React frontend for cloud uploads, GZIP compression and file management."),
  saved("zylocloud-backend", 1400, "FastAPI backend for cloud uploads, AWS S3, Lambda GZIP compression and Supabase."),
  saved("jurixai", 1000, "AI-powered legal assistant for legal research and document analysis."),
  saved("roadguard-frontend", 301, "React dashboard for real-time pothole detection and road safety."),
  saved("roadguard-backend", 325, "FastAPI backend for pothole detection, road safety APIs and reports."),
];
