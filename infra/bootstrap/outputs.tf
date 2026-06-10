# Remote Backend Configuration
output "api_code_bucket_name" {
  value       = aws_s3_bucket.api_code.bucket
  description = "Name of the S3 bucket used to deploy API code"
}

output "media_bucket_name" {
  value       = aws_s3_bucket.media.bucket
  description = "Name of the S3 bucket used for user profile images and media uploads"
}

output "vpc_id" {
  value = module.vpc.vpc_id
}

output "public_subnet_ids" {
  value = module.vpc.public_subnet_ids
}

output "security_group_id" {
  value = module.security_group.security_group_id
}

output "dynamodb_table_name" {
  value       = aws_dynamodb_table.tf_locks.name
  description = "Name of the DynamoDB table used for Terraform state locking"
}

output "sns_topic_arn" {
  value = aws_sns_topic.your_topic.arn
}

output "web_bucket_name" {
  value       = aws_s3_bucket.web_app.bucket
  description = "Name of the S3 bucket used to host the web app"
}

output "cloudfront_domain_name" {
  value       = aws_cloudfront_distribution.web_app.domain_name
  description = "CloudFront domain to access the web app (e.g. use in DNS CNAME)"
}

output "cloudfront_distribution_id" {
  value       = aws_cloudfront_distribution.web_app.id
  description = "CloudFront distribution ID — used for cache invalidations in CI/CD"
}