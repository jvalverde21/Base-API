# Remote Backend Configuration
variable "aws_region" {
  description = "AWS region (e.g., us-east-1)"
  type        = string
}
variable "org" {
  description = "Org slug for naming (e.g., myorg)"
  type        = string
}
variable "env" {
  description = "Environment for which Infrastructure elements will  be used."
  type        = string
}
