# AWS Cloud Portfolio

This repository contains a production-ready AWS portfolio website for **Mukesh S Poojary**.
It includes a modern single-page frontend, an interactive visitor counter/contact form integration, and serverless AWS deployment templates.

## Repository Structure

- `index.html` — main frontend entry point
- `css/style.css` — dark theme styling and responsive layout
- `js/main.js` — interactive terminal animation, tabs, project filters, visitor counter, and contact form
- `assets/` — static assets and resume file placeholder
- `sam/` — AWS SAM serverless backend definition and Lambda function
  - `template.yaml` — SAM template for API Gateway, Lambda, and DynamoDB
  - `contact_handler.py` — backend Lambda code for visitor count and contact submissions
- `terraform/` — Terraform hosting and infrastructure infrastructure setup
  - `portfolio-backend.tf` — S3 website hosting, CloudFront CDN, DynamoDB table, and bucket policy
- `.github/workflows/deploy.yml` — GitHub Actions workflow for S3 deployment and backend deployment

## Features

- Hero section with animated AWS CLI terminal commands
- Interactive skills tabs for AWS Services, IaC, CI/CD, and scripting
- Filterable project showcase for Serverless, Containerization, and Automation
- Live resume download button
- Visitor counter widget powered by a backend API
- Contact form submitting to API Gateway/Lambda

## Local Preview

To preview the site locally, use any static HTTP server in the repository root:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## AWS Deployment Overview

### Frontend Hosting

- S3 bucket configured for static site hosting
- CloudFront distribution with HTTPS via ACM
- Website assets served from S3 and cached by CloudFront

### Backend API

- API Gateway routes for `/visitor-count` and `/contact`
- Python Lambda function implemented in `sam/contact_handler.py`
- DynamoDB table `PortfolioData` for visitor count and contact message storage

### CI/CD

- GitHub Actions workflow syncs the site to S3
- Invalidates CloudFront cache after deployment
- Deploys the SAM backend using `sam build` and `sam deploy`

## Setup Notes

- Update `js/main.js` with your real `API_BASE_URL` after deploying the API Gateway endpoint.
- Replace placeholder social links in `index.html` with your GitHub and LinkedIn URLs.
- Place `resume.pdf` in `assets/` or update the resume link.
- Configure GitHub Actions secrets:
  - `S3_BUCKET_NAME`
  - `CLOUDFRONT_DISTRIBUTION_ID`
  - `AWS_ROLE_ARN` / `AWS_WEB_IDENTITY_TOKEN_FILE` (or use another credentials method)

## Infrastructure Deployment

### Terraform

The Terraform configuration is a starting point for provisioning the static site bucket, CloudFront distribution, and DynamoDB table.
Set `bucket_name` and `acm_certificate_arn` in `terraform/portfolio-backend.tf` before applying.

### SAM

Use AWS SAM to deploy the API backend:

```powershell
cd sam
sam build --template-file template.yaml
sam deploy --guided
```

## Notes

This repository is intended as a serverless AWS portfolio reference. It is currently configured with placeholder values and should be updated with actual AWS resource identifiers and secrets before production use.
