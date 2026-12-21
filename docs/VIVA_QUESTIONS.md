# SmartStock viva questions and answers

## DevOps

### 1. What is DevOps?
DevOps is a set of practices that brings software development and operations together to deliver and maintain software more reliably.

### 2. What is the purpose of CI?
Continuous Integration automatically checks changes when developers push code or open a pull request. It helps find problems early.

### 3. What does CD mean?
Continuous Delivery prepares changes so they can be released reliably. Continuous Deployment automatically releases changes after required checks. SmartStock's current workflow verifies and builds; it does not deploy to AWS.

### 4. Why automate project checks?
Automation makes the same checks repeatable and reduces dependence on remembering manual steps.

## Git and GitHub

### 5. What is Git?
Git is a distributed version-control system that records changes to files over time.

### 6. What is GitHub?
GitHub is an online service for hosting Git repositories and collaborating through pull requests, issues, and automation.

### 7. What is a commit?
A commit is a saved snapshot of tracked project changes with a message and author information.

### 8. What is a branch?
A branch is an independent line of development. It lets a developer work on a feature without changing the shared main branch immediately.

### 9. Why use feature branches?
Feature branches isolate work, make review easier, and allow CI checks before work is merged into `main`.

### 10. What does `git pull` do?
It fetches changes from a remote branch and integrates them into the current local branch.

### 11. What does `git push` do?
It sends local commits to a remote repository.

### 12. What is a merge conflict?
A merge conflict occurs when Git cannot automatically combine overlapping edits. A developer must choose the correct combined content and test it.

### 13. What is a pull request?
A pull request asks collaborators to review proposed branch changes before they are merged into another branch.

### 14. Why should secrets not be committed?
Anyone with repository access could copy them, and removing them from the latest file does not erase their history. Credentials should be revoked and stored in an approved secrets mechanism.

## Docker and Compose

### 15. What is Docker?
Docker packages an application and its runtime dependencies into a portable container image.

### 16. What is a Docker image?
An image is a built, immutable template used to start containers.

### 17. What is a container?
A container is a running instance of an image with its own process environment.

### 18. Why does SmartStock use a multi-stage Dockerfile?
The dependency and build stages can use development tools, while the final stage copies only the standalone production output needed to run the application.

### 19. Why run the app as a non-root user?
It limits the permissions available to the process if the application is compromised or misconfigured.

### 20. What is Docker Compose?
Compose describes and runs a set of related containers using a YAML configuration. SmartStock currently defines one frontend service and no database.

### 21. What does port mapping `3000:3000` mean?
It maps port 3000 on the host computer to port 3000 inside the container.

### 22. What is a health check?
A health check periodically tests whether a container's service is responding as expected.

## YAML and GitHub Actions

### 23. What is YAML?
YAML is a human-readable data format that uses indentation to express structure. GitHub Actions uses YAML files to define workflows.

### 24. What triggers the SmartStock workflow?
A push to `main` or a pull request targeting `main`.

### 25. Why use `npm ci` in CI?
It installs exact versions from the lock file and fails if the lock file and package manifest do not agree.

### 26. What does the SmartStock workflow verify?
It runs ESLint, TypeScript checking, Vitest, the Next.js production build, and a Docker image build.

### 27. Does a successful Docker build mean the app was deployed?
No. It proves the image can be built in that workflow. A deployment needs a separate deployment process and cloud resources.

## Testing

### 28. What is a unit test?
A unit test checks a small piece of logic in isolation, such as a function that prevents an excessive stock-out.

### 29. What is Vitest?
Vitest is a JavaScript/TypeScript test runner used here to run unit and component tests.

### 30. What does React Testing Library encourage?
It encourages tests that interact with UI elements as a user would, rather than depending heavily on internal component implementation details.

### 31. How does SmartStock test LocalStorage?
Tests use jsdom's isolated browser-like LocalStorage and clear it after each test, so data does not leak between tests.

## Next.js, React, and TypeScript

### 32. What is Next.js?
Next.js is a React framework that provides routing, rendering, build tooling, and other application features.

### 33. What is the App Router?
It is Next.js's file-system routing model organized under the `app` directory, with route pages and layouts.

### 34. What is a React component?
A component is a reusable unit of UI, commonly written as a function that returns JSX.

### 35. Why use TypeScript?
TypeScript adds static types that help catch mismatched data and programming mistakes before runtime.

### 36. Why does SmartStock use client components?
The inventory UI needs browser storage, user events, React state, and charts that run in the browser.

## LocalStorage and application architecture

### 37. What is LocalStorage?
LocalStorage is a browser API that stores string key-value pairs for an origin and browser profile.

### 38. Is LocalStorage a database shared by users?
No. It is local to one browser profile. Other users and devices cannot see the data automatically.

### 39. How does the app avoid server-side LocalStorage errors?
The app loads data after client mount and the storage utility checks that `window` exists before using LocalStorage.

### 40. When are demo products added?
When product or category storage keys are absent on first use. Existing saved arrays are loaded instead of being reset on refresh.

### 41. How does SmartStock prevent duplicate SKUs?
It compares trimmed SKU strings without regard to case when validating a product create or edit.

### 42. How does stock-out validation work?
The stock operation checks that the quantity is a positive whole number and no greater than the available quantity before reducing stock.

### 43. How is inventory value calculated?
The dashboard and reports multiply each product's purchase price by its current quantity and sum the results.

### 44. Why export a CSV?
CSV is a portable tabular format that can be opened in spreadsheet software. In this application it also gives users a manual way to keep a copy of local inventory.

## AWS and project-specific decisions

### 45. What are ECR and ECS?
Amazon ECR stores container images. Amazon ECS schedules and operates containers; Fargate provides managed compute capacity for ECS tasks.

### 46. Which port does the SmartStock container use?
Port 3000. The Docker and Compose configurations expose/map this port.

### 47. Does SmartStock need a database to deploy to ECS?
No. The frontend container can serve the app without a backend or database. Inventory state is still stored in each visitor's browser.

### 48. Has this project created AWS resources?
No. It provides a documented deployment plan and example commands. A student must use an approved account, review costs, and provision resources deliberately.

### 49. What would be required for multi-device inventory synchronization?
A shared backend and persistent service would be needed. That would change the current frontend-only architecture and is outside this assignment's stated scope.

### 50. What should the team demonstrate in GitHub Actions?
The team should show an actual workflow run triggered by a push or pull request and explain the result. A workflow file alone is not proof that it has run successfully.

