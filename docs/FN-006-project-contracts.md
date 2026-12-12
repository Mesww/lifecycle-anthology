# FN-006 · Case study function and component contracts

Version 1.0 · READY · Architect validated 2026-12-12

Implements [FT-005](FT-005-project-case-studies.md); acceptance tests [TC-003](TC-003-project-validation.md). Interfaces below are fixed across worker tasks. Helpers may remain private.

## FN-006A · Project data

Owner: data task, `src/data/projects.ts`.

```ts
export interface Screenshot {
  src: string
  alt: string
  caption?: string
}
export interface Project {
  id: string
  slug: string
  version: string
  name: string
  year: number
  description: string
  category: string
  problem: string
  solution: string
  value: string
  technologies: readonly string[]
  screenshots: readonly Screenshot[]
  href?: string
}
export const projects: readonly Project[]
```

Slugs are unique exact lowercase product names: `flowcast`, `unora`, `gems`, `faceshutter`. Preserve old metadata and order. `category` uses the four owner-provided English category names. `problem`, `solution`, `value` contain the supplied Thai meaning; combine intended benefits into coherent prose in value if needed. UI heading must distinguish intended value. No new verified-feature/responsibility/measurement assertions. Initial `screenshots: []` for every case.

Screenshot order is array order. Public approved files go under `public/projects/<slug>/` and are referenced as `/projects/<slug>/<filename>`. Require meaningful nonempty alt; optional caption adds context, not secrets. Maintenance guide explains editing arrays, reordering/removing entries and files, approved publication only, optional captions, no confidential files in public even if unreferenced, and image optimization. No runtime upload or validation backend.

Example: `{ src: '/projects/gems/map.webp', alt: 'แผนที่แสดงตำแหน่งรถโดยสารภายในมหาวิทยาลัย', caption: 'หน้าติดตามตำแหน่งรถ' }` describes data format only and must not create or claim an available screenshot.

## FN-006B · Work shell and query lifecycle

Owner: shell task, `Projects.tsx`, `ProjectItem.tsx`, `index.css`.

`Projects(): React.JSX.Element` remains named and unchanged for App. It owns selected project, native dialog ref, close behavior, scroll locking and history listeners. It imports the named gallery from `./ProjectGallery`.

```ts
interface ProjectItemProps {
  project: Project
  index: number
  onOpen: (project: Project) => void
}
export function ProjectItem(props: ProjectItemProps): React.JSX.Element
```

ProjectItem preserves `li.project-item`, reveal style, `.project-details` native details and summary, first initially open, description/technologies and optional link. Add `button.project-open`, type button, as a sibling outside details (never nested inside summary or another control), with `aria-label={`ดูกรณีศึกษา ${project.name}`}`. It calls onOpen(project), can carry aria-haspopup=dialog, and is always visible with JavaScript independently of open state. Hide it without html.js to avoid nonworking no-script control.

Detail dialog selector `.project-dialog`, accessible title `#project-detail-title` with product name, close button accessible name `ปิดรายละเอียดโปรเจกต์`. Include category/version/year, overview, headings `ปัญหา`, `แนวทางแก้ไข`, `คุณค่าที่คาดหวัง`, technologies and ProjectGallery. Preserve original metadata exactly. Single native detail modal; no production route dependency. A valid selected case may cause content render then showModal in an effect. Initial server/client state is no selected project and no open dialog, even for a query URL; read location after mount.

Query behavior:

- On mount/popstate, resolve `new URL(location.href).searchParams.get('project')` via exact slug match. Valid opens case; missing/invalid closes or stays closed without exceptions. Unknown values may remain in URL; do not navigate away or show bogus details.
- User opens case: store invoking button, background scroll coordinates and prior URL; push one entry derived from current URL with `project` set. Keep path, other query keys, fragment and existing history.state values. Mark only the entry owned by this interaction with a namespaced state field (do not overwrite caller state).
- User close/Escape: if on an entry created by this open, back to the prior entry and let popstate synchronize. On direct/refresh-opened links, replace only the project query away, keep unrelated URL state, and close immediately. Never call history.back from a direct query and inadvertently leave the site.
- Back closes/restores previous selected URL; Forward reopens its case. Removing query through browser navigation must update dialog state. React updates for popstate must not push entries.
- Closing an invalid or direct entry cannot strand the dialog awaiting an event that will not fire. Avoid recursive close/cancel handlers; `cancel` preventDefault then run the same user-close policy.
- Opening/closing must not change the hash or disclosure open states. Browser globals only inside effects/events. Remove listeners and restore prior body overflow styles on cleanup.

Minimal reference pseudocode (not a complete implementation):

```text
mount/popstate => read current URL => exact known slug or null
open(project) => remember trigger/scroll; push preserved URL with project slug;
                 set selected
selected effect => showModal once after content exists; focus close
userClose => owned entry ? history.back() : replace URL without project and set null
selected null/cleanup => close native dialog; restore overflow, scroll and trigger
```

Focus close initially with preventScroll. Use showModal for native inert/focus behavior. Restore the actual trigger when connected; direct entry fallback focuses matching `.project-open` with preventScroll, else Work heading made focusable if necessary. Store original overflow and scroll once per modal session; restoration should not jump to top, and do not replace browser Back/Forward restoration policy globally. Content scrolls within the bounded dialog; background remains locked while nested viewer opens/closes. On dialog backdrop click closing is optional; if added, only close outside actual panel bounds.

Use theme primitives var(--bg), var(--surface), var(--ink), var(--line), var(--acc). Surface prose and buttons use ink to preserve contrast. Dialog max-height accounts for dynamic viewport and mobile safe areas, no horizontal overflow at 360px. Honor existing reduced-motion override and outline style. Do not edit unrelated styles.

## FN-006C · Screenshot gallery

Owner: gallery task, `ProjectGallery.tsx` and optional co-located CSS.

```ts
import type { Screenshot } from '../data/projects'
export function ProjectGallery({ screenshots }: {
  screenshots: readonly Screenshot[]
}): React.JSX.Element | null
```

No URL/project ownership, no body scroll-lock ownership and no shared state with shell. Gallery unmounts/resets when the selected project changes (shell can key by slug). Empty array returns null, no placeholder controls. Nonempty renders `.project-gallery` with first selected by default, proportional preview image within reserved aspect-ratio frame (contain, never crop), optional caption, loading status and accessible enlarge button. `<img>` uses supplied alt, async decoding; avoid loading all full-size images eagerly. Thumbnail buttons in array order use meaningful accessible names such as `ดูภาพที่ 2` and aria-pressed for selected state. Selected thumbnail never depends on color alone. One image omits previous/next and thumbnail redundancy. Multiple images provide labelled `ภาพก่อนหน้า` and `ภาพถัดไป` controls with wraparound order; show selected position of total. Thumbnail click changes selected image. No auto-play or swipe dependency.

Enlarge opens second native dialog `.project-image-dialog`, labelled `ภาพขยาย`, with proportional large image, optional caption, explicit close name `ปิดภาพขยาย`, and same previous/next behavior for multiple images. Viewer image has useful viewport area; native dialog may scroll to inspect content. No Fullscreen API required. Initial focus is viewer close. Escape closes viewer only (cancel event must not close parent); close returns focus to enlarge button. Parent remains open/inert under viewer. On teardown, close native viewer if open. ArrowLeft/ArrowRight are optional conveniences only when focus is in gallery/viewer and not in editable controls; never install interfering global shortcuts.

On source change show loading status until load/error. Cached completion must not leave a permanent spinner. On failure show readable Thai unavailable message in the stable frame, remove failed img or hide broken-image display, and disable enlarge for that image; navigation to other images remains possible. A failed thumbnail must also avoid broken-icon presentation. Different source transitions must reset failure state. Nonempty captions are associated with visible image using figure/figcaption or equivalent.

Example sequence: [A,B,C] initially shows A; next shows B; thumbnail 3 shows C; next wraps to A. Viewer opens A; Escape restores enlarge focus and leaves detail dialog open. Empty array yields no gallery. One image permits enlarge without navigation. Reference: native dialogs (`showModal`, `cancel`, `close`) plus existing portfolio button/focus patterns; no third party gallery dependency.
