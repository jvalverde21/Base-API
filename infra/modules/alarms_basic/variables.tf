variable "project" { type = string }
variable "env"     { type = string }

# Si no pasas un topic, se crea uno
variable "sns_topic_arn" {
  type    = string
  default = null
}

variable "alert_emails" {
  description = "Suscriptores email al SNS (si se crea)."
  type        = list(string)
  default     = []
}

# LAMBDA
variable "lambda_function_names" {
  description = "Nombres exactos de funciones Lambda para alarmear errores."
  type        = list(string)
  default     = []
}
variable "lambda_errors_threshold" {
  type    = number
  default = 1
}

# ALB (Application Load Balancer) - nombres 'app/...' o 'net/...'
variable "alb_names" {
  description = "Nombres de LoadBalancer para alarmear 5XX."
  type        = list(string)
  default     = []
}
variable "alb_5xx_threshold" {
  type    = number
  default = 5
}

# API Gateway (v1) por ApiName
variable "apigw_names" {
  description = "Nombres de APIs para alarmear 5XX."
  type        = list(string)
  default     = []
}
variable "apigw_5xx_threshold" {
  type    = number
  default = 5
}
