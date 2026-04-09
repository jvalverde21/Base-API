output "role_name" {
  description = "Nombre del IAM Role para GitHub OIDC"
  value       = aws_iam_role.this.name
}

output "role_arn" {
  description = "ARN del IAM Role para GitHub OIDC"
  value       = aws_iam_role.this.arn
}
