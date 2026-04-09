variable "project"         { type = string }
variable "env"             { type = string }
variable "vpc_id"          { type = string }
variable "name"            { type = string }
variable "tags" { 
    type = map(string)
    default = {}
    }
variable "security_group_description" { type = string }
variable "ingress_rules" {
  description = "List of ingress rules for the security group"
  type = list(object({
    from_port   = number
    to_port     = number
    protocol    = string
    cidr_blocks = optional(list(string), [])
    security_groups = optional(list(string), [])
    description = optional(string)
  }))
  default = []
}

variable "egress_rules" {
  description = "List of egress rules for the security group"
  type = list(object({
    from_port   = number
    to_port     = number
    protocol    = string
    cidr_blocks = optional(list(string), [])
    security_groups = optional(list(string), [])
    description = optional(string)
  }))
  default = []
}