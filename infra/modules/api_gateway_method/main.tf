variable "methods_map" {
  description = "Map of method objects"
  type = map(object({
    resource_id   = string
    http_method   = string
    authorization = string
  }))
}
resource "aws_api_gateway_method" "this" {
  for_each = { for k, m in var.methods_map : k => m }
  rest_api_id   = var.rest_api_id
  resource_id   = each.value.resource_id
  http_method   = each.value.http_method
  authorization = each.value.authorization
}