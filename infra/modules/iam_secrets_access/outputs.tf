output "policy_arn" {
  description = "ARN de la política de lectura de secretos adjuntada al rol."
  value       = aws_iam_policy.this.arn
}
