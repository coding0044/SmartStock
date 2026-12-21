# SmartStock
## Frontend-Only Inventory Management System

**Mohammad Ali Jinnah University, Karachi**  
**Course:** Developer Operations (**CS-4404**)  
**Project:** SmartStock  
**Group members:**  
- `[Member 1 — name and student ID]`
- `[Member 2 — name and student ID]`
- `[Add or remove member placeholders as required]`

**Submission date:** `[Enter submission date]`

---

## Abstract

SmartStock is a browser-based inventory management application developed as a Developer Operations semester project. It provides a dashboard, product and category management, stock-in and stock-out recording, stock alerts, transaction history, and downloadable CSV reports. The project is intentionally frontend-only: it does not use a server API or a database. React state and browser LocalStorage provide the interactive experience and persistence within one browser profile. This choice keeps the application straightforward to run and demonstrate while making the limitations of local-only storage explicit.

The application uses Next.js App Router, React, TypeScript, Tailwind CSS, Lucide icons, and Recharts. The repository also contains automated tests, a multi-stage Docker build, Docker Compose configuration, and a GitHub Actions workflow. The workflow checks code quality, types, tests, production compilation, and container image construction. AWS deployment is documented as a manual ECR and ECS-on-Fargate plan; no AWS resources or GitHub repository are claimed as provisioned by this deliverable.

## 1. Introduction

Small shops and student demonstrations benefit from a clear way to see what products they carry, how much stock is available, and which products need restocking. A simple, local-first inventory tool can demonstrate these workflows without requiring a backend, database administration, or cloud account. SmartStock was designed for this purpose and for demonstrating the software delivery practices covered in CS-4404.

The application emphasizes operational clarity: users can modify a product catalog, record stock movements, see derived inventory metrics, and export a CSV. Its deployment packaging separates build-time dependencies from the production runtime. A CI workflow provides repeatable automated checks whenever changes are pushed or submitted for review.

## 2. Problem statement

Manual inventory tracking can make it difficult to identify low stock, understand stock movement, and calculate approximate inventory value. A student project also needs to demonstrate source control, automated verification, and portable packaging. SmartStock addresses these needs with an interactive frontend and a repeatable DevOps workflow, while deliberately avoiding a backend and persistent shared database.

## 3. Objectives

1. Build a responsive inventory interface with functional navigation.
2. Provide product and category management with validation.
3. Record stock increases and decreases without allowing stock to become negative.
4. Derive dashboard figures and alerts from actual client-side inventory data.
5. Persist data in browser LocalStorage and explain its browser-specific behavior.
6. Generate a CSV report for download.
7. Test core business rules and browser-facing behavior.
8. Package the application in Docker and provide a Compose configuration.
9. Automate linting, type checking, tests, production build, and Docker image build with GitHub Actions.
10. Document a safe, manual AWS container deployment approach without provisioning cloud resources.

## 4. Technology stack

| Area | Technology | Purpose |
|---|---|---|
| Web framework | Next.js App Router | Page routing and production web build |
| UI | React | Interactive client components |
| Language | TypeScript | Domain types and static checking |
| Styling | Tailwind CSS | Responsive styling and design tokens |
| Icons | Lucide React | Interface icons |
| Charts | Recharts | Inventory and stock-health visualizations |
| Client persistence | Browser LocalStorage | Per-browser saved inventory |
| Unit/component tests | Vitest, jsdom, React Testing Library | Business rule and UI verification |
| Container | Docker, Docker Compose | Repeatable production runtime |
| Automation | GitHub Actions and YAML | Pull request and main-branch CI |
| Planned cloud target | Amazon ECR and ECS Fargate | Optional container distribution/runtime |

## 5. System architecture

The browser renders the Next.js application. A shared inventory context loads and persists products, categories, and transactions through a small LocalStorage utility. Inventory calculations and validation are pure TypeScript functions so they can be tested independently. No HTTP request, API route, server action, database, or external persistence service is part of the application.

```mermaid
flowchart TD
  User[User] --> UI[Next.js App Router UI]
  UI --> Pages[Dashboard / Products / Categories / Stock / History / Reports]
  Pages --> Context[React inventory context]
  Context --> Rules[Inventory validation and calculations]
  Context <--> Store[Browser LocalStorage]
  Pages --> Charts[Recharts analytics]
  Pages --> CSV[Browser CSV download]
```

**Important limitation:** LocalStorage is scoped to a browser origin and browser profile. Two users, browsers, or devices do not share data. Clearing browser data removes the inventory. CSV export provides a manual copy; it is not automatic backup or synchronization.

## 6. Application features

### 6.1 Dashboard

The dashboard derives product count, total units, inventory value at purchase cost, and stock alerts from current inventory. It displays category quantity and stock-health charts, low-stock warnings, and recent movement history.

### 6.2 Products

Users can create, view, edit, search, filter, sort, and delete products. Product data includes name, SKU, description, category, purchase and selling prices, available quantity, minimum stock level, and creation date. SKU checks are case-insensitive to avoid duplicate identifiers.

### 6.3 Categories

Users can create and rename categories. Category names are checked for duplicates. A category that is still assigned to one or more products cannot be deleted; users must reassign products first.

### 6.4 Stock control and alerts

Stock-in increases quantity and stock-out decreases it. Each successful action records the old quantity, new quantity, movement quantity, timestamp, product name, type, and optional note. Quantity must be a positive whole number. A stock-out cannot exceed the product’s available quantity. The low-stock rule is `quantity <= minimumStock`; out-of-stock products are separately identified at zero.

### 6.5 History and reports

Activity history can be searched and filtered by movement type. Reports summarize category quantities and purchase-cost valuation and display products at or below minimum stock. CSV exports use quoted/escaped fields for spreadsheet compatibility.

## 7. LocalStorage implementation

The storage module contains reusable loading and saving functions and uses versioned keys: `smartstock.products.v1`, `smartstock.categories.v1`, and `smartstock.transactions.v1`. Access is guarded against server-side rendering. On first use, sample data is provided for missing products and categories, while transaction history begins empty. Existing stored data is read on application startup and is not reset on refresh. Invalid JSON or structurally invalid arrays fall back safely to sample data (or an empty transaction list).

The application waits until client mount before loading inventory. This avoids reading browser-only storage during server rendering and prevents the initial server HTML from depending on LocalStorage. Successful operations update shared React state; the resulting state is written to browser storage. If browser persistence fails, the user is notified to export a CSV copy.

## 8. Git and GitHub implementation

The repository includes `.gitignore` and a documented branch/PR workflow in `docs/GIT_WORKFLOW.md`. The requested development branches are `feature/product-management` and `feature/devops-pipeline`; the document explains how each should be created from `main`, reviewed, and merged.

**Status distinction:** This deliverable contains Git workflow instructions only. A GitHub repository, remote, branch history, pull requests, and successful pushes must be created by the student/team; they are not represented as already completed.

## 9. Docker implementation

The Dockerfile uses official Node.js Alpine images and three stages: dependencies, build, and runtime. Next.js standalone output reduces the production runtime contents. The final image runs as a dedicated non-root user, listens on port 3000, disables telemetry, and includes a lightweight HTTP health check.

## 10. Docker Compose

`docker-compose.yml` defines one frontend service, maps host port 3000 to container port 3000, sets production environment variables, restarts unless stopped, and checks container health. It intentionally defines no database or backend service. The browser—not the container—owns inventory LocalStorage.

## 11. GitHub Actions CI

The workflow in `.github/workflows/ci-cd.yml` runs for pushes to `main` and pull requests targeting `main`. On a GitHub-hosted Ubuntu runner, it checks out code, configures Node.js 22 with npm caching, installs locked dependencies using `npm ci`, then runs ESLint, TypeScript checking, Vitest, a production build, and a Docker image build. Permissions are limited to repository contents read access, and the workflow needs no secrets.

```mermaid
flowchart LR
  Event[Push to main or PR targeting main] --> Checkout[Checkout]
  Checkout --> Node[Node.js 22 and npm cache]
  Node --> Install[npm ci]
  Install --> Lint[ESLint]
  Lint --> Types[TypeScript]
  Types --> Tests[Vitest]
  Tests --> Build[Next.js production build]
  Build --> Docker[Docker image build]
  Docker --> Result[CI result]
```

This is continuous integration and container-build verification, not an automated AWS deployment. A successful run must be demonstrated in the GitHub Actions UI after the repository is uploaded; no run result is asserted in this report.

## 12. Automated testing

Vitest uses jsdom and React Testing Library. Focused checks cover product creation and editing rules, duplicate SKU prevention, stock-in/out calculations, invalid and insufficient stock, low/out-of-stock classification, search/category filtering, dashboard rendering, LocalStorage persistence, and escaped CSV output. Run `npm test` to execute the suite. Actual results should be recorded by the group after running the checks; this report intentionally does not invent a result.

## 13. Cloud deployment plan

The deployment target is AWS ECR and ECS with Fargate. A team can build and locally verify the standalone image, push a versioned tag to ECR, define a Fargate task with port 3000 and an execution role, then run an ECS service. An HTTPS load balancer is appropriate for wider access but has separate cost and configuration implications.

No AWS account was accessed and no resources were provisioned for this project. The runbook in `docs/CLOUD_DEPLOYMENT.md` includes prerequisites, example commands, networking and port notes, verification, rollback, and cleanup guidance. AWS pricing and free-tier eligibility should be checked before use.

## 14. Design and implementation considerations

- **Browser-only persistence:** This is simple to demonstrate and satisfies the no-backend requirement, but it does not provide synchronization or server-side backup.
- **Hydration:** Browser storage is only loaded after mount so server rendering does not access `window.localStorage`.
- **Business rules:** Stock and SKU validation are centralized in the inventory module, rather than duplicated between pages.
- **Safe stock changes:** Each movement stores before/after counts and refuses invalid or insufficient stock-out requests.
- **Container footprint:** Next.js standalone output and multi-stage builds keep development dependencies out of the final runtime image.
- **Cloud cost and security:** AWS provisioning is not automated; an approved environment, least privilege, restricted ingress, and cleanup are necessary.

## 15. Conclusion

SmartStock combines a functional local-first inventory workflow with student-demonstrable source control, testing, containerization, and CI configuration. Its feature set supports product catalog maintenance, stock tracking, alerts, history, and report export. The project maintains a clear boundary between the implemented frontend/CI artifacts and the not-yet-executed GitHub and AWS activities.

## 16. Future improvements

Within the frontend-only constraint, future work could add CSV import with validation, configurable currency and localization, print-friendly reports, accessibility audits, and browser-side backup/restore. Shared access, role-based permissions, centralized backups, and multi-device synchronization would require a backend and persistent shared data store; those are outside this project’s current architecture and must not be implied as implemented.

## 17. References

1. Next.js Documentation, App Router: <https://nextjs.org/docs/app>
2. React Documentation: <https://react.dev/learn>
3. TypeScript Handbook: <https://www.typescriptlang.org/docs/handbook/intro.html>
4. Tailwind CSS Documentation: <https://tailwindcss.com/docs>
5. Recharts Documentation: <https://recharts.org/en-US/>
6. Vitest Documentation: <https://vitest.dev/guide/>
7. Docker Documentation: <https://docs.docker.com/>
8. GitHub Actions Documentation: <https://docs.github.com/actions>
9. Amazon ECS Developer Guide: <https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html>
10. Amazon ECR User Guide: <https://docs.aws.amazon.com/AmazonECR/latest/userguide/what-is-ecr.html>

