import { projects } from "../data/projects";
import { site } from "../data/site";
import { ProjectItem } from "./ProjectItem";

export function Projects(): React.JSX.Element {
  return (
    <section
      aria-labelledby="work-heading"
      className="section py-20 md:py-28"
      data-reveal="section"
      id="work"
    >
      <div className="mb-10 max-w-2xl">
        <h2
          className="section-heading text-3xl font-semibold tracking-tight sm:text-4xl"
          id="work-heading"
        >
          {site.sections.work.heading}
        </h2>
        <p className="mt-4 leading-7 text-muted">
          {site.sections.work.description}
        </p>
      </div>
      <ol className="project-list divide-y divide-ink/10 border-y border-ink/10">
        {projects.map((project, index) => (
          <ProjectItem index={index} key={project.id} project={project} />
        ))}
      </ol>
    </section>
  );
}
