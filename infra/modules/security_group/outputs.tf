output "security_group_id" {
  value       = aws_security_group.custom.id
  description = "The ID of the security group created by this module."
}

output "security_group_arn" {
  value       = aws_security_group.custom.arn
  description = "The ARN of the security group created by this module."
}

output "security_group_name" {
  value       = aws_security_group.custom.name
  description = "The name of the security group created by this module."
}