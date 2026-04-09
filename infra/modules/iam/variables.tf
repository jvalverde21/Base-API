variable "project" {
  description = "Slug del proyecto (kebab-case), p.ej. 'sapiens'."
  type        = string
}

variable "assume_services" {
  description = "Servicios que podrán asumir el role (principal de servicio)."
  type        = list(string)
  default     = ["ec2.amazonaws.com"]
}

variable "role_name_override" {
  description = "Nombre explícito del role (opcional). Si no se define, se usa 'role-<project>-example-<env>'."
  type        = string
  default     = null
}

variable "aws_region" {
  description = "AWS region for resources"
  type        = string
}

variable "env" {
  description = "Environment name"
  type        = string
}

variable "sns_topic_arn" {
  description = "ARN of the SNS topic for Lambda publish"
  type        = string
}