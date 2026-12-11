# CP-001 · Component contracts

Version 1.0 · READY

The content developer owns these components. Use one named component per requested file under `src/components/`. App is the default export in `src/App.tsx`. Functions return `React.JSX.Element`. Data types and localized copy are in [FT-003](FT-003-content.md). Dynamic state belongs in the hooks defined by [FT-002](FT-002-interaction.md). Tests in [TC-001](TC-001-validation.md) validate both enabled and disabled JavaScript.

## Component interfaces

| File and symbol | Props | Semantic output and behavior |
| --- | --- | --- |
| `App.tsx` → default `App` | None | Calls `useReveal` once. Renders a keyboard skip link, Header, main with Hero/Projects/Skills/Contact, Footer, and ProgressBar. |
| `Header.tsx` → `Header` | None | Header landmark with identity anchor to `#top`, Thai-labeled nav, links to the three sections and ThemeToggle. |
| `Hero.tsx` → `Hero` | None | Intro section with the sole h1, descriptive paragraph, two native links and StatusCard. Use the h1 as the section’s accessible name. |
| `StatusCard.tsx` → `StatusCard` | None | Card with an optional localized heading and semantic definition list of the three status pairs. Tracks precise pointer movement into `--mx` and `--my` and toggles spotlight visibility without introducing render state. |
| `Projects.tsx` → `Projects` | None | Section `#work` named by its h2 with an ordered list of the four ProjectItem instances, keyed by project ID. Stable reveal order follows display order. |
| `ProjectItem.tsx` → `ProjectItem` | `{ project: Project; index: number }` | List item with the native `details`. First item is initially open. Summary contains version, title, year and a decorative plus/×. Details body holds Thai description, chip list and project anchor. Let the browser control disclosure state and handle its activation. |
| `Skills.tsx` → `Skills` | None | Section `#skills` named by h2. Three groups in data order, each named by an h3 and containing a technology list. |
| `Contact.tsx` → `Contact` | None | Section `#contact` named by h2, prominent email anchor, and a list of profile links. |
| `Footer.tsx` → `Footer` | None | Footer landmark with the localized copyright line. |
| `ProgressBar.tsx` → `ProgressBar` | None | Calls `useScrollProgress`, renders one decorative `aria-hidden="true"` strip, and writes its numeric `--progress` inline. |
| `ThemeToggle.tsx` → `ThemeToggle` | None | JS-enhanced `type="button"` with a localized, stable accessible name and pressed state indicating dark appearance. Calls `toggleTheme(event.currentTarget)`. SVG or text indicator is decorative if a label names the control. |

Native anchors preserve normal navigation. The main landmark has `id="main-content"` and can accept programmatic focus via `tabIndex={-1}`. Make the skip link the first keyboard focus target. Name each content section through its own heading ID. For project details, avoid inert ARIA roles or event overrides on summaries. React’s `open={index === 0}` establishes the initial markup. The browser owns subsequent toggles. Preserve control state on unrelated rerenders.

## Shared markup and CSS hooks

Supply these class names and attributes where applicable. Tailwind utility classes may be combined with them.

| Component or subtree | Class / attribute interface |
| --- | --- |
| App frame | `skip-link` targets `main#main-content`. `page-shell#top` is the constrained content wrapper. |
| Header | `site-header`, `brand`, `site-nav`, `theme-toggle`. |
| Hero | `hero`, an inner `hero-copy`, `hero-heading`, `hero-description`, `hero-actions`, `button-primary`, `button-secondary`, `status-card`, `status-grid`. |
| Spotlight | `status-card[data-spotlight]` only while an eligible pointer is over the card. Write `--mx` and `--my` as px coordinates relative to its bounding rectangle. Ignore touch input and clear active state on pointer leave/cancel. |
| Sections | `section` and `data-reveal="section"` on Work, Skills and Contact. Their h2 uses `section-heading`. |
| Projects | `project-list`, `project-item` with `data-reveal="project"`, `project-details`, `project-summary`, `project-version`, `project-title`, `project-year`, `project-marker`, `project-content`, `project-chips`, `project-link`. Use `--reveal-delay` for the stagger, starting .10s and increasing .15s per item. |
| Skills | `skills-grid`, `skill-group` with `data-reveal="skill"`, `skill-list`. Skills use the same `--reveal-delay` with smaller regular offsets. |
| Technology pill | `chip` on each technology item or chip element. A chip is static text. |
| Contact and footer | `contact-email`, `contact-links`, `site-footer`. |
| Progress | `scroll-progress`, `--progress` as numeric 0–1. Progress and ThemeToggle are hidden by CSS until the root has `js`. |

On the first server and client render, the theme hook’s null state should produce identical markup. Be consistent about decorative controls/icons and their `aria-hidden` state. No script is necessary to read content, navigate, or open a project. See [reference examples](examples/portfolio-patterns.md).
