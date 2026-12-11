# Implementation plan

Version 1.1 · READY

| Step | Work | Completion evidence |
| --- | --- | --- |
| 1 | Architect defines the READY architecture, features, functions, components, tests and reference patterns | Cross-linked specification set under `docs/` |
| 2A | Foundation builds Vite, React, strict TS, Tailwind v4, static production rendering and CSS | FT-001 and TC-001 build, layout, CSS and fallback checks |
| 2B | Interaction implements browser entry, pre-paint theme initialization and focused interaction hooks | FT-002 and FN-001 behavior checks |
| 2C | Content implements the Thai data and semantic app components | FT-003 and CP-001 data and markup checks |
| 3 | Tester verifies the integrated app across desktop, mobile, no-JavaScript, theme, behavior and motion cases | TC-001 commands, browser/version and observed results |
| 4 | Independent reviewer verifies implementation, contracts, actual evidence and relevant patterns | Review decision plus reproducible findings, if any |
| 5 | Developer corrects findings in the relevant owned files and tester reruns affected checks | Defect disposition and updated evidence |
| 6 | Release documents editing and running, verifies static production output again and reports gate disposition | README and real release output and evidence |

Steps 2A, 2B and 2C are parallel writing scopes. Step 3 requires their combined application. Steps 4–6 need their immediate predecessors. The development preview is available through `npm install && npm run dev`. The production preview uses `npm run build && npm run preview`. Publishable artifacts are in `dist/`.

Architect-validated status applies to the contracts. A feature reaches DONE only after the required checks and independent approval. Record unavailable runtime models, fallback roles/models and any unverified gate in handoff. See the [ownership table](architecture.md#paths-and-ownership).

## Deployment extension · FT-004

| Step | Owner and work | Completion evidence |
| --- | --- | --- |
| D1 | Architect validates FT-004, FN-005, TC-002 and minimal reference examples | READY contracts and explicit ownership |
| D2A | Deployment developer implements six configuration paths assigned by FT-004 | Production no-port Compose, independent local overlay, static nginx build |
| D2B | Guide developer writes `docs/deployment.md` | Exact local/VPS/tunnel/update commands against FN-005 |
| D3 | Tester executes local Docker acceptance tests and records `docs/deployment-validation.md` | Actual build, HTTP/cache, health, network/DNS and lifecycle evidence |
| D4 | Reviewer independently compares final files and evidence with contracts | Approval or concrete defects |
| D5 | Owners fix findings and tester reruns affected checks | No unresolved critical/high findings |
| D6 | Release verifies final production output and reports scope of delivery | Verified package; live rollout explicitly pending when access is unavailable |

D2A and D2B run in parallel after D1. D3 needs D2A and checks guide consistency after D2B. D4–D6 follow their predecessors. Deployment uses manual `git pull` then `docker compose up -d --build`; no CI, registry, new tunnel container or Nextcloud edits are part of this task. Actual VPS network discovery, Cloudflare hostname/DNS setup and live smoke checks require operator access and must not be reported as completed from local tests.
