variable "project"        { type = string }
variable "env"            { type = string }
variable "aws_region"     { type = string }
variable "owner"          { type = string }
variable "cost_center"    { type = string }
variable "account_id"        { type = string }
variable "confidentiality" {
  description = "Confidentiality tag for resources"
  type        = string
  default     = "internal" 
}

variable "data_class" {
  description = "Data classification tag for resources"
  type        = string
  default     = "general"
}
variable "org" {
  description = "Organization name"
  type        = string
}

variable "db_username" { type = string }
variable "db_password" { type = string }
variable "aws_topic_name" { type = string }