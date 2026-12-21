# SmartStock — presentation outline

**Target duration:** 10–15 minutes  
**Audience:** CS-4404 Developer Operations  
**Reminder:** Replace group-member placeholders and capture your own application/GitHub screenshots. Do not present an unrun CI check or uncreated AWS deployment as complete.

## Slide 1 — SmartStock

**Bullets**
- Frontend-Only Inventory Management System
- Mohammad Ali Jinnah University, Karachi
- Developer Operations — CS-4404
- Group members: `[names and student IDs]`

**Presenter explanation:** Introduce the project as an inventory tool and a demonstration of a repeatable software delivery process. State clearly that the application is frontend-only and stores inventory in each browser.

**Suggested visual:** SmartStock dashboard screenshot and university/course title.

## Slide 2 — Project introduction

**Bullets**
- A browser-based inventory workspace for products and stock movements
- Local-first: no API, backend, or database
- Built with Next.js, React, TypeScript, Tailwind CSS, and Recharts

**Presenter explanation:** Explain the target user workflow: maintain a product catalog, record stock changes, and use alerts and reports to make decisions.

**Suggested visual:** Architecture diagram from the report.

## Slide 3 — Problem statement and objectives

**Bullets**
- Manual tracking makes quantities, restock needs, and valuation difficult to inspect
- Provide searchable products and category organization
- Prevent invalid stock movements and keep a history
- Demonstrate testing and DevOps automation

**Presenter explanation:** Connect the feature goals to the course: the app is useful to demonstrate, and its checks/container workflow show how changes can be verified consistently.

**Suggested visual:** Simple “manual list → SmartStock” comparison or objectives graphic.

## Slide 4 — Features and live demonstration

**Bullets**
- Dashboard totals, charts, low-stock alerts, and recent activity
- Product/category CRUD, search, filters, sorting, and details
- Stock in/out, transaction history, and CSV reports

**Presenter explanation:** Demonstrate adding a product, searching/filtering it, recording stock in and out, observing the dashboard/history change, and downloading a report. Show that an over-sized stock-out is rejected.

**Suggested visual:** Live product table, stock control screen, and report export. Use screenshots only from your own run.

## Slide 5 — Git and GitHub

**Bullets**
- `main` is the integration branch
- `feature/product-management` and `feature/devops-pipeline`
- Push, pull request, review, CI checks, and merge

**Presenter explanation:** Describe how the team should create a feature branch, make focused commits, push, request review, and merge into `main`. If repository operations are still pending, say so plainly.

**Suggested visual:** Your actual GitHub branch/PR page, or the Git workflow diagram drawn for the presentation.

## Slide 6 — Docker implementation

**Bullets**
- Multi-stage build: dependencies → production build → runtime
- Next.js standalone output
- Non-root runtime user, port 3000, container health check

**Presenter explanation:** Explain that the final runtime image includes the standalone app and static assets, rather than the development toolchain. Show `docker build` and `docker run`.

**Suggested visual:** Dockerfile stage diagram or terminal output from your local build.

## Slide 7 — Docker Compose

**Bullets**
- One `smartstock` frontend service
- Port mapping `3000:3000`, restart policy, and health check
- No database or backend container

**Presenter explanation:** Explain `docker compose up --build`, how to inspect `ps` and logs, and how to stop with `down`. LocalStorage remains browser-specific and is not stored inside the container.

**Suggested visual:** Compose service diagram and healthy `docker compose ps` output if actually verified.

## Slide 8 — CI pipeline and YAML

**Bullets**
- Runs on pushes to `main` and pull requests targeting `main`
- Node.js 22, cached npm dependencies, `npm ci`
- ESLint → TypeScript → Vitest → Next.js build → Docker build

**Presenter explanation:** Walk through the ordered workflow and describe fail-fast behavior. This workflow validates/builds the image; it does not publish to AWS. Show a green run only if one exists in the repository.

**Suggested visual:** CI/CD Mermaid diagram from the report or an actual GitHub Actions run page.

## Slide 9 — AWS deployment plan

**Bullets**
- Build and tag Docker image
- Push image to Amazon ECR
- Run as an ECS Fargate service on port 3000
- No backend/database; each browser retains its own LocalStorage

**Presenter explanation:** Outline ECR and ECS roles, task definition, networking, verification, and cleanup. State whether deployment remains planned; the project does not provision AWS resources automatically. Mention that costs and free-tier eligibility must be checked.

**Suggested visual:** AWS plan diagram; use a placeholder diagram, not a fabricated live service URL.

## Slide 10 — Challenges, conclusion, and future work

**Bullets**
- Hydration-safe browser storage and persistence boundaries
- Preventing duplicate SKUs and invalid stock movements
- CI and container build reproducibility
- Future: CSV import/restore, localization, accessibility improvements

**Presenter explanation:** Summarize what is implemented and its boundaries. Explain that multi-user sync and centralized backup would require a different architecture, which is intentionally excluded.

**Suggested visual:** Checklist of completed implementation and clearly separate manual follow-up tasks.

