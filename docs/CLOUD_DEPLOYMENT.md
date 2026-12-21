# AWS container deployment plan

## Scope and status

SmartStock is a frontend-only Next.js application. The target deployment uses Amazon Elastic Container Registry (ECR) for the image and Amazon ECS with AWS Fargate to run the container. It requires **no backend service, API, or database**. This document is a plan and runbook only: this project setup did not sign in to AWS, create cloud resources, push an image, or deploy the service.

AWS charges depend on region, runtime, load balancer, networking, storage, and data transfer. Do not assume a service is free because of a free-tier label. Use a university-approved account if available, check current AWS pricing, add budget alerts, and get approval before creating resources.

## Architecture

```mermaid
flowchart LR
  Browser[User browser] -->|HTTPS| Entry[Application entry point]
  Entry --> ECS[ECS service on Fargate]
  ECS --> Task[SmartStock container :3000]
  Build[Local or CI Docker build] -->|Push image| ECR[Amazon ECR]
  ECR -->|Image pull| Task
  Browser -. "Inventory stays in this browser's LocalStorage" .-> Browser
```

Choose an Application Load Balancer for a stable HTTPS entry point in a production setup; it adds cost. For a classroom demonstration, a public Fargate task IP can be used if the course environment permits it, but public IPs can change when tasks are replaced. Restrict inbound access to the intended audience.

## Prerequisites

- An AWS account/subscription approved for the course and a region selected by the team.
- AWS CLI v2, Docker, and an authenticated AWS profile with least-privilege permission to create/use ECR and ECS resources.
- AWS account ID, region, and a globally unique ECR repository name. Store credentials in the AWS credential provider/role mechanism, never in the repository.
- Docker build and application checks passing locally.

## 1. Build and verify the image

From the project directory:

```powershell
npm ci
npm run lint
npm run typecheck
npm test
npm run build
docker build -t smartstock:latest .
docker run --rm -p 3000:3000 smartstock:latest
```

Open `http://localhost:3000` and verify the dashboard, products, stock actions, and CSV export. Stop the local container before proceeding. The image exposes port `3000`; the ECS task definition must use container port `3000` and TCP.

## 2. Create and push to ECR

Set placeholders for the actual account and region. Create an ECR repository once, authenticate Docker, tag, and push:

```powershell
$AWS_REGION = "YOUR-APPROVED-REGION"
$AWS_ACCOUNT_ID = "YOUR-12-DIGIT-ACCOUNT-ID"
$ECR_REPOSITORY = "smartstock"
$ECR_URI = "$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/$ECR_REPOSITORY"

aws sts get-caller-identity
aws ecr create-repository --repository-name $ECR_REPOSITORY --region $AWS_REGION
aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin "$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com"
docker build -t smartstock:latest .
docker tag smartstock:latest "$ECR_URI`:latest"
docker push "$ECR_URI`:latest"
```

If the repository already exists, do not create it again. Use immutable, versioned image tags (for example a Git commit SHA) for repeatable deployments rather than relying only on `latest`. Configure ECR lifecycle rules and image scanning as appropriate.

## 3. Run on ECS Fargate

In the AWS Console or with an instructor-provided IaC stack:

1. Create/use an ECS cluster with Fargate capacity.
2. Create a task definition for Linux/Fargate. Select the pushed ECR image, allocate modest CPU/memory for a demonstration, and set container port `3000` / TCP. Add a container health check equivalent to the Dockerfile check (`fetch` the local page).
3. Set `NODE_ENV=production`, `PORT=3000`, and `HOSTNAME=0.0.0.0` if the task definition does not inherit these image defaults.
4. Attach the ECS task execution role with permission to pull from ECR and write required logs. Do not give the application container unnecessary AWS permissions; it has no AWS API integration.
5. Create an ECS service using the task definition. For public access, select a VPC/subnets and networking model approved by the course. Configure security groups to allow inbound TCP 3000 only from an intended source for a temporary direct-IP demo, or attach an Application Load Balancer listener on HTTPS 443 forwarding to the task's HTTP port 3000.
6. For a durable public production URL, configure DNS and TLS at the load balancer. This entails additional resources/cost and is outside this project’s automated CI.
7. Wait for the ECS service deployment to reach steady state. Review task status and CloudWatch logs if it does not.

Do not expose an ECS task's public IP broadly without understanding the security group and networking rules. Prefer HTTPS through a load balancer when the application is exposed beyond a controlled classroom environment.

## 4. Verify and update

- Open the approved load balancer URL or task IP and port in a browser.
- Confirm the page responds, dashboard charts render, CRUD and stock adjustments work, and CSV download succeeds.
- Create a product in one browser and verify it is not present in another browser. This demonstrates that LocalStorage is browser-specific and **not** shared application storage.
- In the ECS service, confirm the desired task count is running and the health check is passing; inspect CloudWatch logs for startup errors.
- To update, build and push a new versioned tag, update the ECS task definition to that image, and deploy a new service revision. Roll back to the previous task definition if verification fails.
- When the course demonstration is over, delete the ECS service/tasks, load balancer, cluster (if no longer used), networking resources created solely for the demo, and ECR images/repository as appropriate. Confirm no shared course resources are being removed.

## CI/CD boundary

`.github/workflows/ci-cd.yml` is an automated continuous integration check. It builds and verifies the Docker image but does not publish to ECR or deploy to AWS. Adding cloud deployment would require a separately approved AWS identity strategy (prefer GitHub OIDC with tightly scoped IAM rather than long-lived access keys), environment protection, image tagging, and a rollback plan. No AWS credentials or secrets are required by the current workflow.

