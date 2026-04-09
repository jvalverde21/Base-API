output "secretsmanager_arn" {
  description = "ARN del secreto creado."
  value       = aws_secretsmanager_secret.this[0].arn
}