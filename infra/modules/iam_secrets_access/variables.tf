variable "role_name" {
  description = "Nombre del IAM Role al que adjuntar la política de lectura de secretos."
  type        = string
}

variable "secretsmanager_arns" {
  description = "ARNs de Secrets Manager que el rol puede leer."
  type        = list(string)
  default     = []
}

variable "ssm_parameter_arns" {
  description = "ARNs de parámetros SSM que el rol puede leer."
  type        = list(string)
  default     = []
}
