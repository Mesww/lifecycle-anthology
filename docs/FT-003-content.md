# FT-003 · Thai portfolio content and semantic UI

Version 1.0 · READY

**Objective.** Present the introduction, work, skills and contact details in a single-page portfolio. This scope owns all authored copy and app/component markup. See [ownership](architecture.md#paths-and-ownership), [CP-001 contracts](CP-001-components.md) and [TC-001 cases](TC-001-validation.md).

## Data contract

`src/data/projects.ts` exports `projects` and `Project`. The type is as follows.

```ts
export interface Project {
  id: string
  version: string
  name: string
  year: number
  description: string
  technologies: readonly string[]
  href: string
}
```

`projects` is a `readonly Project[]` in the following order. Use stable URL-safe IDs.

| ID | Version | Name | Year |
| --- | --- | --- | --- |
| shelf | v3.0 | Shelf | 2026 |
| tide | v2.1 | Tide | 2025 |
| paperplane | v1.4 | Paperplane | 2024 |
| community | v1.0 | เว็บไซต์วิสาหกิจชุมชน | 2023 |

Keep project descriptions, technology chips and destinations in the records. Default open state belongs to the first rendered item, independently of identity and year. Descriptions should be concise Thai copy aligned with plausible project scope. Project descriptions and tech stacks are editable portfolio examples, as the user supplied titles/versions/years without further details. Use safe, valid placeholder destinations at `https://example.com/` with per-project paths or query identifiers, and define those by record.

Use `src/data/site.ts` for the remaining UI. It may define typed immutable records for identity, section headings/labels, intro, status, skill groups, contact, footer, navigation, button/accessibility labels and the visible email. `src/data/metadata.json` owns the Thai title and description for Vite. All authored UI copy, including ARIA labels, belongs under `src/data/`. Symbolic icons, version strings, product names, technology names, identity, email and brand names keep their natural spelling.

### Required details

- Header name `Worawut Khumnoi` links to `#top`. Navigation labels `ผลงาน`, `ทักษะ`, `ติดต่อ` link to `#work`, `#skills`, `#contact`.
- Hero h1 is exactly `ผมสร้างเว็บแอปที่ใช้งานง่ายและดูแลต่อได้ยาวๆ`. Include a concise Thai full-stack description. Primary `ดูผลงาน` links to `#work`. Secondary `ส่งอีเมลหาผม` links to `mailto:hello@example.com`.
- The status card shows current status, location and languages, with Thai labels. In the absence of real values use neutral Thai sample copy and document those values as editable placeholders.
- Work has four native project disclosures with version, name, year, indicator, description, technology chips and a link.
- Skills has three groups in Frontend, Backend, Tooling order. Use Thai group labels with conventional technology names underneath. Keep plausible technologies editable under `src/data/`.
- Contact prominently renders `hello@example.com` as a mailto link, plus GitHub and LinkedIn. Use the platform homepages as placeholders without inventing accounts. The footer renders `© 2026 Worawut Khumnoi`.

## Acceptance

1. All listed strings, anchors, project order and metadata are present in correct locations in runtime and production HTML. Editable copy and destinations originate in data.
2. The semantic keyboard path reaches skip link, navigation, controls, native disclosures and links. Closed disclosures hide their content according to browser semantics, including with JavaScript disabled.
3. Header, hero, work, skills, contact and footer fulfill the [component contracts](CP-001-components.md). Layout and behavior are observable down to 360px according to [TC-001](TC-001-validation.md).
