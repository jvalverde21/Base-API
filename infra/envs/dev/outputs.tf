output "api_gateway_rest_api_id" {
  value = aws_api_gateway_rest_api.main.id
}

output "api_gateway_stage_name" {
  value = aws_api_gateway_stage.main.stage_name
}