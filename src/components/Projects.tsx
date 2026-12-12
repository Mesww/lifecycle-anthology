import { useEffect, useRef, useState } from "react";
import { ProjectGallery } from "./ProjectGallery";
import { projects, type Project } from "../data/projects";
import { site } from "../data/site";
import { ProjectItem, ProjectTechnologies } from "./ProjectItem";

export function Projects(): React.JSX.Element {
  const [selected, setSelected] = useState<Project>();
  const dialog = useRef<HTMLDialogElement>(null);
  const session = useRef<string | undefined>(undefined);

  useEffect(() => {
    // A fresh page load must never navigate away when a shared link is closed.
    session.current = String(performance.timeOrigin);
    function sync() {
      const slug = new URL(location.href).searchParams.get("project");
      setSelected(projects.find((project) => project.slug === slug));
    }
    sync();
    // History traversal can reset focus and scroll after popstate dispatch.
    let pending: number;
    function afterTraversal() {
      clearTimeout(pending);
      pending = window.setTimeout(sync, 0);
    }
    window.addEventListener("popstate", afterTraversal);
    return () => {
      clearTimeout(pending);
      window.removeEventListener("popstate", afterTraversal);
    };
  }, []);

  function open(project: Project) {
    const url = new URL(location.href);
    url.searchParams.set("project", project.slug);
    history.pushState({ ...history.state, wmesProject: session.current }, "", url);
    setSelected(project);
  }

  function close() {
    if (session.current && history.state?.wmesProject === session.current) {
      history.back();
      return;
    }
    const url = new URL(location.href);
    url.searchParams.delete("project");
    history.replaceState(history.state, "", url);
    setSelected(undefined);
  }

  useEffect(() => {
    const panel = dialog.current;
    if (!selected || !panel) return;
    const trigger = document.querySelector<HTMLButtonElement>(
      `.project-open[data-project="${selected.slug}"]`,
    );
    const { scrollX, scrollY } = window;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    panel.showModal();
    panel.scrollTop = 0;
    panel.querySelector("button")?.focus({ preventScroll: true });

    return () => {
      panel.close();
      document.body.style.overflow = overflow;
      trigger?.focus({ preventScroll: true });
      window.scrollTo({ left: scrollX, top: scrollY, behavior: "instant" });
    };
  }, [selected]);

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
          <ProjectItem onOpen={open} index={index} key={project.id} project={project} />
        ))}
      </ol>
      <dialog
        ref={dialog}
        className="project-dialog"
        aria-labelledby="project-detail-title"
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const active = event.currentTarget.querySelector("dialog[open]") ?? event.currentTarget;
          const buttons = active.querySelectorAll<HTMLButtonElement>(
            "button:enabled:not(dialog:not([open]) *)",
          );
          const first = buttons[0];
          const last = buttons[buttons.length - 1];
          if (event.target === (event.shiftKey ? first : last)) {
            event.preventDefault();
            (event.shiftKey ? last : first).focus();
          }
        }}
        onCancel={(event) => {
          if (event.target !== event.currentTarget) return;
          event.preventDefault();
          close();
        }}
      >
        {selected && (
          <>
            <div className="case-bar">
              <span>{selected.version} · {selected.year}</span>
              <button type="button" className="project-close" aria-label="ปิดรายละเอียดโปรเจกต์" onClick={close}>
                ปิด <span aria-hidden="true">×</span>
              </button>
            </div>
            <div className="case-body">
              <h2 id="project-detail-title">{selected.name}</h2>
              <p lang="en" className="case-category">{selected.category}</p>
              <p className="case-overview">{selected.description}</p>
              <ProjectGallery key={selected.slug} screenshots={selected.screenshots} />
              {[
                ["ปัญหา", selected.problem],
                ["แนวทางแก้ไข", selected.solution],
                ["คุณค่าที่คาดหวัง", selected.value],
              ].map(([title, body]) => (
                <div className="case-row" key={title}>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              ))}
              <div className="case-row">
                <h3>เทคโนโลยีที่ใช้</h3>
                <ProjectTechnologies project={selected} />
              </div>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
