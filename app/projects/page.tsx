import { getPageContent, getPageMetadata, getProjects } from "@/lib/content/public-site";
import { PageHeader } from "@/components/page-header";
import { ProjectCard } from "@/components/project-card";
import { Reveal } from "@/components/reveal";
import { DarkProjectIndex } from "@/components/dark-experience/dark-project-index";

export const generateMetadata = () => getPageMetadata("projects");

export default async function ProjectsPage() {
  const [projects, page] = await Promise.all([getProjects(), getPageContent("projects")]);
  return (
    <>
      <PageHeader
        eyebrow={page?.eyebrow || "Projects"}
        zone="projects"
        index="01"
        title={page?.title || "Technical case studies"}
        description={page?.description || "Structured reports covering problem, architecture, challenges, results, and limitations."}
      />
      <div className="container-wide py-14 sm:py-16">
        <DarkProjectIndex projects={projects} />
        <div className="grid gap-5 dark:hidden md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, i) => (
            <Reveal key={project.slug} delay={(i % 3) * 80} className="h-full">
              <ProjectCard project={project} index={i} />
            </Reveal>
          ))}
        </div>
      </div>
    </>
  );
}
