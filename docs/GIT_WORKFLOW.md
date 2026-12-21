# Git and GitHub workflow

This document explains how to upload SmartStock and use the two feature branches required by the CS-4404 assignment. Commands are examples to run in a local terminal from the project directory. GitHub operations have **not** been performed on your behalf.

## 1. Create a GitHub repository

1. Sign in to GitHub and select **New repository**.
2. Name it `SmartStock` (or another agreed team name), choose visibility with your instructor/team, and do not initialize it with a README, license, or `.gitignore` because this project already contains those files.
3. Copy the HTTPS repository URL shown by GitHub.
4. Open PowerShell in the project directory and run:

```powershell
git init
git add .
git commit -m "Initial SmartStock project"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/SmartStock.git
git push -u origin main
```

Replace the URL with the actual repository URL. If Git asks for identity, configure the name/email provided for your GitHub account. Do not put access tokens in source files or commit them.

## 2. Product-management branch

Create the first feature branch from `main`, commit the product work, push it, and open a pull request:

```powershell
git checkout main
git pull origin main
git checkout -b feature/product-management
# Make and test product-management changes
git add .
git commit -m "Implement product management"
git push -u origin feature/product-management
```

On GitHub, create a pull request with base `main` and compare `feature/product-management`. Review the changes and CI checks, then merge the PR. Pull the updated main branch:

```powershell
git checkout main
git pull origin main
```

## 3. DevOps-pipeline branch

Branch from the newly updated `main`, implement or refine DevOps configuration, push, and open a second pull request:

```powershell
git checkout -b feature/devops-pipeline
# Make and test Docker, Compose, workflow, and documentation changes
git add .
git commit -m "Add DevOps pipeline and container setup"
git push -u origin feature/devops-pipeline
```

Create a pull request targeting `main`, check the workflow, and merge it. Then synchronize:

```powershell
git checkout main
git pull origin main
```

For a classroom demonstration without pull requests, the instructor may allow local merges. The above branch/PR path is preferred because it leaves a review and CI history.

## 4. Useful Git commands

```powershell
git branch
git checkout -b feature/product-management
git checkout -b feature/devops-pipeline
git push
git pull
git merge feature/product-management
git log --oneline --graph --decorate --all
```

- `git branch` lists local branches. Add `-a` to include remote branches.
- `git checkout -b <name>` creates and switches to a branch. Recent Git also supports `git switch -c <name>`.
- `git push` sends commits to the configured remote. For a new branch, set upstream with `git push -u origin <branch>`.
- `git pull` fetches and integrates the upstream branch.
- `git merge <branch>` integrates the named branch into the current branch. Confirm the current branch first with `git branch`.
- `git log` displays commit history; the options above provide a compact graph.

## 5. Team practices

- Keep commits small and descriptive; do not commit `.env` files, tokens, or generated `node_modules`/`.next` folders.
- Pull the latest `main` before creating feature branches.
- Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` before requesting review.
- Resolve conflicts deliberately, run checks again, and only then complete the merge.
- The GitHub Actions workflow runs automatically for pushes to `main` and pull requests targeting `main`.

