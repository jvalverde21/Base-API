output "method" {
  description = "The API Gateway method resource."
  value       = aws_api_gateway_method.this
}

output "method_ids" {
  value = { for k, m in aws_api_gateway_method.this : k => m.id }
}

output "http_method" {
  description = "The HTTP method (GET, POST, etc)."
  value = { for k, m in aws_api_gateway_method.this : k => m.http_method }
}