
variable "resources" {
  description = "Map of resource configs"
  type = map(object({
    path_part = string
    parent    = string
  }))
  default     = {}
}
variable "rest_api_id" {
  description = "The ID of the API Gateway REST API"
  type        = string
}
variable "root_parent_id" {
  description = "The root parent resource ID (e.g., /api)"
  type        = string
}