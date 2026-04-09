output "role_name" {
  description = "Nombre del IAM Role creado."
  value       = aws_iam_role.lambda_exec_role.name
}

output "role_arn" {
  description = "ARN del IAM Role creado."
  value       = aws_iam_role.lambda_exec_role.arn
}
