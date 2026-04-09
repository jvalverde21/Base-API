variable "project" {
  description = "Slug del proyecto (kebab-case), p.ej. 'sapiens'."
  type        = string
}

variable "env" {
  description = "Entorno de despliegue: dev | qa | prod."
  type        = string
}

variable "aws_region" {
  description = "Región AWS, p.ej. us-east-1."
  type        = string
}

variable "cidr_block" {
  description = "CIDR del VPC."
  type        = string
  validation {
    condition     = can(cidrnetmask(var.cidr_block))
    error_message = "cidr_block debe ser un CIDR válido, p.ej. 10.10.0.0/16."
  }
}

variable "az_count" {
  description = "Número de AZs a utilizar para crear subnets públicas."
  type        = number
  default     = 2
  validation {
    condition     = var.az_count >= 1 && var.az_count <= 3
    error_message = "az_count debe estar entre 1 y 3."
  }
}
