
#resource "aws_api_gateway_resource" "this" {
#  for_each   = var.resources
#  rest_api_id = var.rest_api_id
#  parent_id = (each.value.parent == null || each.value.parent == "api") ? var.root_parent_id : aws_api_gateway_resource.this[each.value.parent].id
#  path_part   = each.value.path_part
#}

resource "aws_api_gateway_resource" "users" {
  rest_api_id = var.rest_api_id
  parent_id   = var.root_parent_id 
  path_part   = "users"
}

resource "aws_api_gateway_resource" "user_by_id" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.users.id
  path_part   = "{id}"
}

resource "aws_api_gateway_resource" "activate_user" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.users.id
  path_part   = "activateUser"
}

resource "aws_api_gateway_resource" "user_by_email" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.users.id
  path_part   = "by-email"
}

resource "aws_api_gateway_resource" "email_param" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.user_by_email.id
  path_part   = "{email}"
}

resource "aws_api_gateway_resource" "user_authentication" {
  rest_api_id = var.rest_api_id
  parent_id   = var.root_parent_id 
  path_part   = "userAuthentication"
}

resource "aws_api_gateway_resource" "twofa" {
  rest_api_id = var.rest_api_id
  parent_id   = var.root_parent_id 
  path_part   = "twofa"
}

resource "aws_api_gateway_resource" "generate_sns" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.twofa.id
  path_part   = "generateSNS"
}

resource "aws_api_gateway_resource" "enable_sns" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.twofa.id
  path_part   = "enableSNS"
}

resource "aws_api_gateway_resource" "validate_sns" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.twofa.id
  path_part   = "validateSNS"
}

resource "aws_api_gateway_resource" "generate_qr" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.twofa.id
  path_part   = "generateQR"
}

resource "aws_api_gateway_resource" "generate_qr_event_id" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.generate_qr.id
  path_part   = "{eventId}"
}

resource "aws_api_gateway_resource" "generate_qr_event_user" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.generate_qr_event_id.id
  path_part   = "{userId}"
}

resource "aws_api_gateway_resource" "validate_qr" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.twofa.id
  path_part   = "validateQR"
}

resource "aws_api_gateway_resource" "forgot_password" {
  rest_api_id = var.rest_api_id
  parent_id   = var.root_parent_id 
  path_part   = "forgotPassword"
}

resource "aws_api_gateway_resource" "forgot_password_email" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.forgot_password.id
  path_part   = "{email}"
}

resource "aws_api_gateway_resource" "validate_reset_password" {
  rest_api_id = var.rest_api_id
  parent_id   = var.root_parent_id 
  path_part   = "validateResetPassword"
}

resource "aws_api_gateway_resource" "reset_password" {
  rest_api_id = var.rest_api_id
  parent_id   = var.root_parent_id 
  path_part   = "resetPassword"
}

resource "aws_api_gateway_resource" "confirm_email" {
  rest_api_id = var.rest_api_id
  parent_id   = var.root_parent_id 
  path_part   = "confirmEmailAddress"
}

resource "aws_api_gateway_resource" "confirm_email_by_email" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.confirm_email.id
  path_part   = "{email}"
}


resource "aws_api_gateway_resource" "location" {
  rest_api_id = var.rest_api_id
  parent_id   = var.root_parent_id 
  path_part   = "locations"
}

resource "aws_api_gateway_resource" "provincias" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.location.id
  path_part   = "provincias"
}

resource "aws_api_gateway_resource" "provincias_id" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.provincias.id
  path_part   = "{id}"
}

resource "aws_api_gateway_resource" "provincias_id_cantones" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.provincias_id.id
  path_part   = "cantones"
}

resource "aws_api_gateway_resource" "cantones" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.location.id
  path_part   = "cantones"
}

resource "aws_api_gateway_resource" "cantones_id" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.cantones.id
  path_part   = "{id}"
}

resource "aws_api_gateway_resource" "cantones_id_distritos" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.cantones_id.id
  path_part   = "distritos"
}

resource "aws_api_gateway_resource" "pictures" {
  rest_api_id = var.rest_api_id
  parent_id   = var.root_parent_id 
  path_part   = "pictures"
}

resource "aws_api_gateway_resource" "pictures_type" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.pictures.id
  path_part   = "{type}"
}

resource "aws_api_gateway_resource" "pictures_type_id" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.pictures_type.id
  path_part   = "{id}"
}

resource "aws_api_gateway_resource" "events" {
  rest_api_id = var.rest_api_id
  parent_id   = var.root_parent_id 
  path_part   = "events"
}

resource "aws_api_gateway_resource" "events_id" {
  rest_api_id = var.rest_api_id
  parent_id   = aws_api_gateway_resource.events.id
  path_part   = "{id}"
}
