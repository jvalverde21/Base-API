variable "project" {
  description = "Slug del proyecto (kebab-case), p.ej. 'sapiens'."
  type        = string
}

variable "env" {
  description = "Entorno de despliegue: dev | qa | prod."
  type        = string
}

variable "retention_in_days" {
  description = "Retención de logs en días para el Log Group base."
  type        = number
  default     = 30
  validation {
    condition     = contains([1,3,5,7,14,30,60,90,120,150,180,365,400,545,731,1827,3653], var.retention_in_days)
    error_message = "retention_in_days debe ser uno de los valores permitidos por CloudWatch Logs."
  }
}

variable "log_group_name_override" {
  description = "Nombre explícito del Log Group (opcional). Si no se define, se usa '/<project>/<env>/base'."
  type        = string
  default     = null
}
