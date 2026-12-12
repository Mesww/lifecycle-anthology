import type { CSSProperties } from "react";
import type { Project } from "../data/projects";
import { site } from "../data/site";

interface ProjectItemProps {
  project: Project;
  index: number;
  onOpen: (project: Project) => void;
}

interface RevealStyle extends CSSProperties {
  "--reveal-delay": string;
}

export function ProjectItem({
  project,
  index,
  onOpen,
}: ProjectItemProps): React.JSX.Element {
  const style: RevealStyle = { "--reveal-delay": `${0.1 + index * 0.15}s` };
  return (
    <li className="project-item py-1" data-reveal="project" style={style}>
      <details className="project-details group" open={index === 0}>
        <summary className="project-summary flex cursor-pointer list-none items-center gap-4 py-6 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent">
          <span className="project-version min-w-14 text-xs font-semibold tracking-wide text-accent">
            {project.version}
          </span>
          <span className="project-title flex-1 text-xl font-semibold tracking-tight sm:text-2xl">
            {project.name}
          </span>
          <span className="project-year text-sm text-muted">
            {project.year}
          </span>
          <span
            aria-hidden="true"
            className="project-marker ml-2 text-2xl font-light leading-none"
          />
        </summary>
        <div className="project-content grid gap-5 pb-7 pl-0 sm:pl-[4.5rem]">
          <p className="max-w-2xl leading-7 text-muted">
            {project.description}
          </p>
          <ProjectTechnologies project={project} />
         {project.href && <a
            aria-label={`${site.labels.projectLink}: ${project.name}`}
            className="project-link w-fit font-semibold text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent"
            href={project.href}
            rel="noreferrer"
            target="_blank"
          >
            {site.labels.projectLink}
            <span aria-hidden="true"> ↗</span>
          </a>}
        </div>
      </details>
      <button
        type="button"
        className="project-open"
        aria-haspopup="dialog"
        aria-label={`ดูกรณีศึกษา ${project.name}`}
        data-project={project.slug}
        onClick={() => onOpen(project)}
      >
        ดูกรณีศึกษา
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M3 13 13 3M4 3h9v9" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
    </li>
  );
}

export function ProjectTechnologies({ project }: { project: Project }) {
  return (
    <ul
      aria-label={`${site.labels.projectTechnologies} ${project.name}`}
      className="project-chips flex flex-wrap gap-2"
    >
      {project.technologies.map((technology) => (
        <li
          className="chip rounded-full border border-ink/10 px-3 py-1.5 text-sm"
          key={technology}
        >
          {technology}
        </li>
      ))}
    </ul>
  );
}
