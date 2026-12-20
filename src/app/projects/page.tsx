import { redirect } from "next/navigation";

// Projects live on the home page (#projects section).
export default function ProjectsPage() {
  redirect("/#projects");
}
