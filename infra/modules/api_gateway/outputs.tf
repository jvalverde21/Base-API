#output "resource_ids" {
#  description = "Map of resource names to their IDs."
#  value = { for k, r in aws_api_gateway_resource.this : k => r.id }
#}

output "users_resource_id" {
  value = aws_api_gateway_resource.users.id
}

output "user_by_id_resource_id" {
  value = aws_api_gateway_resource.user_by_id.id
}

output "user_activate_user_id" {
  value = aws_api_gateway_resource.activate_user.id
}

output "user_by_email_resource_id" {
  value = aws_api_gateway_resource.user_by_email.id
}

output "email_param_resource_id" {
  value = aws_api_gateway_resource.email_param.id
}

output "auth_resource_id" {
  value = aws_api_gateway_resource.user_authentication.id
}

output "twofa_resource_id" {
  value = aws_api_gateway_resource.twofa.id
}

output "generate_sns_resource_id" {
  value = aws_api_gateway_resource.generate_sns.id
}

output "enable_sns_resource_id" {
  value = aws_api_gateway_resource.enable_sns.id
}

output "validate_sns_resource_id" {
  value = aws_api_gateway_resource.validate_sns.id
}

output "forgot_password_resource_id" {
  value = aws_api_gateway_resource.forgot_password.id
}

output "forgot_password_email_resource_id" {
  value = aws_api_gateway_resource.forgot_password_email.id
}

output "validate_reset_password_resource_id" {
  value = aws_api_gateway_resource.validate_reset_password.id
}

output "reset_password_resource_id" {
  value = aws_api_gateway_resource.reset_password.id
}

output "confirm_email_resource_id" {
  value = aws_api_gateway_resource.confirm_email.id
}

output "confirm_email_by_email_resource_id" {
  value = aws_api_gateway_resource.confirm_email_by_email.id
}

output "generate_qr_resource_id" {
  value = aws_api_gateway_resource.generate_qr.id
}

output "generate_qr_event_id_resource_id" {
  value = aws_api_gateway_resource.generate_qr_event_id.id
}

output "generate_qr_event_user_resource_id" {
  value = aws_api_gateway_resource.generate_qr_event_user.id
}

output "validate_qr_resource_id" {
  value = aws_api_gateway_resource.validate_qr.id
}

output "provincias_resource_id" {
  value = aws_api_gateway_resource.provincias.id
}

output "provincias_id_resource_id" {
  value = aws_api_gateway_resource.provincias_id.id
}

output "provincias_id_cantones_resource_id" {
  value = aws_api_gateway_resource.provincias_id_cantones.id
}

output "cantones_resource_id" {
  value = aws_api_gateway_resource.cantones.id
}

output "cantones_id_resource_id" {
  value = aws_api_gateway_resource.cantones_id.id
}

output "cantones_id_distritos_resource_id" {
  value = aws_api_gateway_resource.cantones_id_distritos.id
}

output "pictures_resource_id" {
  value = aws_api_gateway_resource.pictures.id
}

output "pictures_type_resource_id" {
  value = aws_api_gateway_resource.pictures_type.id
}

output "pictures_type_id_resource_id" {
  value = aws_api_gateway_resource.pictures_type_id.id
}

output "events_resource_id" {
  value = aws_api_gateway_resource.events.id
}

output "events_id_resource_id" {
  value = aws_api_gateway_resource.events_id.id
}