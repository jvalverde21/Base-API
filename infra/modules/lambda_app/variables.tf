variable "project" {
  type = string
}
variable "env" {
  type = string
}
variable "name" {
  type = string # sufijo del nombre lógico de la función
} 

# sistema
variable "runtime" {
  type = string # ej. "python3.12", "nodejs20.x"
}
variable "handler" {
  type = string # ej. "handler.main"
} 
variable "architecture" {
  type    = string
  default = "x86_64" # o "arm64"
} 
variable "memory_mb" {
  type    = number
  default = 256
}
variable "timeout_secs" {
  type    = number
  default = 10
}
variable "reserved_concurrency" {
  type    = number
  default = null
}
variable "provisioned_concurrency" { # crea alias "live" si se setea
  type    = number
  default = null
} 

# Despliegue del código
variable "source_path" {
  type = string # ruta a ZIP o dir; para PoC=ZIP (se subira despues), implemenacion puede ser con serverless framework.
}
variable "source_is_zip" {
  type    = bool
  default = true
}

# VPC (opcional)
variable "vpc_subnet_ids" {
  type    = list(string)
  default = []
}
variable "security_group_ids" {
  type    = list(string)
  default = []
}

# Tags 
variable "tags" {
  type  = map(string)
  default = {}
}

# Env vars NO SENSIBLES (p.ej., nombres/paths de secretos o endpoints)
variable "environment" {
  type    = map(string)
  default = {}
}

# DLQ opcional (SQS ARN)
variable "dlq_sqs_arn" {
  type    = string
  default = null
}

# Logs y tracing
variable "log_retention_days" {
  type    = number
  default = 30
}
variable "enable_xray" {
  type    = bool
  default = true
}

# Permisos extra mínimos (ARNs) que la lambda necesita (p.ej., leer de S3 o invocar X)
variable "extra_policy_json" {
  type    = string
  default = null
}

variable "media_bucket_name" {
  description = "Optional S3 bucket name for image/media object access."
  type        = string
  default     = null
}

variable "media_bucket_key_prefix" {
  description = "Optional object key prefix for image/media access."
  type        = string
  default     = "photo/*"
}

variable "aws_region" {
  description = "AWS region for resources"
  type        = string
}

variable "lambda_zip_name" {
  description = "Name of the Lambda deployment ZIP file"
  type        = string
}

variable "sns_topic_arn" {
  description   = "topic for SNS policy"
  type          = string
}
