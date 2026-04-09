variable "project"         { type = string }
variable "env"             { type = string }
variable "description"      { type = string }

# Variables for secret creation
variable "secret_name" {
  description = "Name of the secret to create."
  type        = string
  default     = null
}

variable "secret_string" {
  description = "Secret value as a JSON string."
  type        = string
  default     = null
}
