# Architecture Elements

This document describes the main architecture elements of the ACC API system.

## 1. API Gateway
- Serves as the single entry point for all client requests.
- Routes HTTP requests to the appropriate AWS Lambda functions.
- Handles authentication, authorization, and request validation.

## 2. AWS Lambda Functions
- Stateless compute units that implement business logic for user management, authentication, two-factor authentication, events, and more.
- Each Lambda function is responsible for a specific domain (e.g., users, auth, twofa).
- Lambda functions are deployed and managed using Terraform modules.

## 3. Database (Amazon RDS)
- Stores persistent data for users, roles, events, audit logs, and related entities.
- Accessed via Sequelize ORM from Lambda functions.
- Credentials and connection details are managed securely using AWS Secrets Manager.

## 4. Amazon SNS (Simple Notification Service)
- Used for sending SMS messages for two-factor authentication and notifications.
- Lambda functions publish messages to SNS topics as needed.

## 5. Amazon S3
- Stores user-uploaded files, such as photos.
- Accessed by Lambda functions for file upload and retrieval.

## 6. IAM Roles and Policies
- Define permissions for Lambda functions to access AWS resources (RDS, SNS, S3, etc.).
- Managed using Terraform modules for least-privilege access.

## 7. Secrets Management
- AWS Secrets Manager and SSM Parameter Store are used to securely store sensitive configuration (DB credentials, API keys, etc.).
- Lambda functions retrieve secrets at runtime.

## 8. Logging and Monitoring
- CloudWatch is used for logging Lambda execution and monitoring metrics.
- X-Ray is enabled for distributed tracing and performance analysis.

## 9. Infrastructure as Code (Terraform)
- All infrastructure (API Gateway, Lambda, IAM, RDS, S3, etc.) is defined and managed using Terraform.
- Modular structure allows for reusable and maintainable code.

---
