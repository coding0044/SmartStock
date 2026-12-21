# SmartStock

SmartStock is a frontend-only inventory management application for the CS-4404 Developer Operations semester project at Mohammad Ali Jinnah University, Karachi. It is built with Next.js App Router, React, TypeScript, Tailwind CSS, Lucide icons, and Recharts.

> **Storage architecture:** SmartStock has no backend, API, or database. Inventory records are kept in the current browser's LocalStorage. They are not shared across browsers or devices. Use the CSV export to make a portable copy.

## Features

- Dashboard metrics computed from inventory data, category charts, stock health, low-stock alerts, and recent activity.
- Product create, read, update, delete, name/SKU/description search, category and status filters, sorting, and detail pages.
- Category management with duplicate-name checks and protection against deleting categories that still contain products.
- Stock-in and stock-out transactions, non-negative quantity validation, and an auditable movement history.
- Inventory summary, category valuation, low-stock report, and CSV export.
- Local-first demo inventory seeded only when the corresponding browser storage key has not been set.
- Responsive navigation, form validation, confirmations, empty states, and toast notifications.
- Vitest/Testing Library tests, standalone multi-stage Docker image, Docker Compose, and GitHub Actions CI.

## Requirements

- Node.js 22 or later (Node 22 is used in CI and the container image)
- npm
- Docker Engine/Desktop for container commands

## Run locally

```powershell
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). On first use, SmartStock loads demo categories and products into browser storage. Reloading preserves existing data. To clear a development browser's inventory, remove `smartstock.products.v1`, `smartstock.categories.v1`, and `smartstock.transactions.v1` from that browser's Local Storage.

## Verification commands

```powershell
npm run lint
npm run typecheck
npm test
npm run build
```

`npm test` runs Vitest once; `npm run test:watch` runs it interactively. Tests use jsdom and isolated in-memory LocalStorage. They do not connect to any remote service.

## Docker

The multi-stage Dockerfile builds Next.js in standalone mode and runs only the standalone output as a non-root user.

```powershell
docker build -t smartstock:latest .
docker run --rm -p 3000:3000 smartstock:latest
```

Open [http://localhost:3000](http://localhost:3000). Stop a foreground container with `Ctrl+C`.

With Compose:

```powershell
docker compose up --build
docker compose ps
docker compose logs -f smartstock
docker compose down
```

Compose runs only the `smartstock` frontend. There is deliberately no database or API container. LocalStorage belongs to the browser, not the container; deleting or replacing the container does not delete the browser's inventory, while clearing browser data does.

## GitHub and CI

See [docs/GIT_WORKFLOW.md](docs/GIT_WORKFLOW.md) for creating a repository, feature branch workflow, pushes, pull requests, merges, and the commands requested for the assignment. No GitHub repository or remote has been created by this project setup.

The workflow at `.github/workflows/ci-cd.yml` runs on pushes to `main` and pull requests targeting `main`. It installs with `npm ci`, runs ESLint, TypeScript, Vitest, the Next.js production build, and a Docker image build. It requires no secrets. A successful CI run is not an AWS deployment.

## AWS deployment plan

The project is prepared for a manual container deployment using Amazon ECR and Amazon ECS on Fargate. No AWS resources have been created, and no deployment has been run. Follow the detailed, cost-conscious procedure in [docs/CLOUD_DEPLOYMENT.md](docs/CLOUD_DEPLOYMENT.md). AWS usage can incur charges; confirm current pricing and university/free-tier eligibility before provisioning anything.

## Project documentation

- [Project report](docs/PROJECT_REPORT.md)
- [Presentation outline](docs/PRESENTATION.md)
- [Cloud deployment plan](docs/CLOUD_DEPLOYMENT.md)
- [Git workflow](docs/GIT_WORKFLOW.md)
- [Viva questions and answers](docs/VIVA_QUESTIONS.md)

## Project layout

```text
src/
  app/                 App Router pages and global styles
  components/          Layout, product, and shared UI
  hooks/               Local inventory context and state
  lib/                 Inventory rules, LocalStorage, and formatting
  tests/               Vitest/Testing Library tests
  types/               Shared TypeScript domain types
docs/                  Project and DevOps documentation
.github/workflows/     GitHub Actions CI pipeline
Dockerfile             Multi-stage standalone production container
docker-compose.yml     Single frontend service
```

