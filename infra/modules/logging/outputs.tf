output "log_group_name" {
  description = "Nombre del CloudWatch Log Group."
  value       = aws_cloudwatch_log_group.base.name
}

output "log_group_arn" {
  description = "ARN del CloudWatch Log Group."
  value       = aws_cloudwatch_log_group.base.arn
}
