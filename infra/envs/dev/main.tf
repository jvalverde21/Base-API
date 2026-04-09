terraform {
  backend "s3" { }
  required_version = ">=1.6.0"
}

variable "lambda_zip_name" {
  description = "Name of the Lambda deployment ZIP file"
  type        = string
}

# module "iam" {
#  source  = "../../modules/iam"
#  project = var.project
#  env     = var.env
#  aws_region = var.aws_region
#  sns_topic_arn = data.terraform_remote_state.infra.outputs.sns_topic_arn
# }

module "logging" {
  source  = "../../modules/logging"
  project = var.project
  env     = var.env
}

data "terraform_remote_state" "infra" {
  backend = "s3"
  config = {
    bucket = "tfstate-acc-us-west-2-dev"
    key    = "bootstrap/terraform.tfstate"
    region = "us-west-2"
  }
}

# === SQS Definitions ===
resource "aws_sqs_queue" "notifications_dlq" {
  name                      = "${var.project}-${var.env}-notifications-dlq"
  message_retention_seconds = 1209600

  tags = {
    Project = var.project
    Env     = var.env
    Purpose = "notifications-dlq"
  }
}

resource "aws_sqs_queue" "notifications" {
  name                       = "${var.project}-${var.env}-notifications"
  visibility_timeout_seconds = 30
  message_retention_seconds  = 345600
  receive_wait_time_seconds  = 10

  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.notifications_dlq.arn
    maxReceiveCount     = 5
  })

  tags = {
    Project = var.project
    Env     = var.env
    Purpose = "notifications"
  }
}

resource "aws_sqs_queue_redrive_allow_policy" "notifications_dlq" {
  queue_url = aws_sqs_queue.notifications_dlq.id

  redrive_allow_policy = jsonencode({
    redrivePermission = "byQueue"
    sourceQueueArns   = [aws_sqs_queue.notifications.arn]
  })
}

locals {
  notifications_queue_access_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "NotificationsQueueAccess"
        Effect = "Allow"
        Action = [
          "sqs:ChangeMessageVisibility",
          "sqs:DeleteMessage",
          "sqs:GetQueueAttributes",
          "sqs:GetQueueUrl",
          "sqs:ReceiveMessage",
          "sqs:SendMessage"
        ]
        Resource = aws_sqs_queue.notifications.arn
      },
      {
        Sid    = "NotificationsSesSend"
        Effect = "Allow"
        Action = [
          "ses:SendEmail",
          "ses:SendRawEmail"
        ]
        Resource = "*"
      }
    ]
  })
}

# === LAMBDA Definitions  ===
module "acc_users" {
  source       = "../../modules/lambda_app"
  project      = var.project
  env          = var.env
  name         = "acc_users_lambda_dev"
  runtime      = "nodejs22.x"
  handler      = "dist/handlers/user.handler"
  architecture = "x86_64"
  memory_mb    = 256
  timeout_secs = 10
  # vpc_subnet_ids         = data.terraform_remote_state.infra.outputs.public_subnet_ids
  # security_group_ids = [data.terraform_remote_state.infra.outputs.security_group_id]
  aws_region    = var.aws_region
  lambda_zip_name = var.lambda_zip_name

  tags = {
    Project         = var.project
    Env             = var.env
  }

  # ZIP placeholder
  source_path = "s3://acc-api-s3-${var.aws_region}-${var.env}/deployments/${var.lambda_zip_name}"
  source_is_zip = true

  environment = {
    APP_NAME                 = "ACC",
    DB_SERVER                = "acc-life-dev.cnnvh0riluvk.us-west-2.rds.amazonaws.com",
    DB_NAME                  = "acc_life_dev",
    DB_USER                  = "accAdmin",
    DB_PASSWORD              = "AccL1fe.26"
    rds_db_secret            = "acc/dev/rds_postgres_db"
    AWS_EMAIL_SOURCE         = "dayanna.barboza@sapiensdev.com"
    PHOTO_BUCKET_NAME        = "acc-life-photos"
    PICTURES_BUCKET_NAME     = "acc-user-media-us-west-2-dev"
    TOKEN_SECRET             = "09f26e402586e2faa8da4c98a35f1b20d6b033c6097befa8be3486a829587fe2f90a832bd3ff9d42710a4da095a2ce285b009f0c3730cd9b8e1af3eb84df6611"
  }
  
  log_retention_days = 14
  enable_xray        = true

  sns_topic_arn         = data.terraform_remote_state.infra.outputs.sns_topic_arn
}

module "acc_auth" {
  source       = "../../modules/lambda_app"
  project      = var.project
  env          = var.env
  name         = "acc_auth_lambda_dev"
  runtime      = "nodejs22.x"
  handler      = "dist/handlers/auth.handler"
  architecture = "x86_64"
  memory_mb    = 256
  timeout_secs = 10
  # vpc_subnet_ids         = data.terraform_remote_state.infra.outputs.public_subnet_ids
  # security_group_ids = [data.terraform_remote_state.infra.outputs.security_group_id]
  aws_region    = var.aws_region
  lambda_zip_name = var.lambda_zip_name

  tags = {
    Project         = var.project
    Env             = var.env
  }

  # ZIP placeholder
  source_path = "s3://acc-api-s3-${var.aws_region}-${var.env}/deployments/${var.lambda_zip_name}"
  source_is_zip = true

  environment = {
    APP_NAME                 = "ACC",
    DB_SERVER                = "acc-life-dev.cnnvh0riluvk.us-west-2.rds.amazonaws.com",
    DB_NAME                  = "acc_life_dev",
    DB_USER                  = "accAdmin",
    DB_PASSWORD              = "AccL1fe.26",
    rds_db_secret            = "acc/dev/rds_postgres_db"
    AWS_EMAIL_SOURCE         = "dayanna.barboza@sapiensdev.com"
    PHOTO_BUCKET_NAME        = "acc-life-photos"
    PICTURES_BUCKET_NAME     = "acc-user-media-us-west-2-dev"
    TOKEN_SECRET             = "09f26e402586e2faa8da4c98a35f1b20d6b033c6097befa8be3486a829587fe2f90a832bd3ff9d42710a4da095a2ce285b009f0c3730cd9b8e1af3eb84df6611"
  }
  
  log_retention_days = 14
  enable_xray        = true

  sns_topic_arn         = data.terraform_remote_state.infra.outputs.sns_topic_arn
}

module "acc_twofa" {
  source       = "../../modules/lambda_app"
  project      = var.project
  env          = var.env
  name         = "acc_twofa_lambda_dev"
  runtime      = "nodejs22.x"
  handler      = "dist/handlers/twofa.handler"
  architecture = "x86_64"
  memory_mb    = 256
  timeout_secs = 10
  # vpc_subnet_ids         = data.terraform_remote_state.infra.outputs.public_subnet_ids
  # security_group_ids = [data.terraform_remote_state.infra.outputs.security_group_id]
  aws_region    = var.aws_region
  lambda_zip_name = var.lambda_zip_name

  tags = {
    Project         = var.project
    Env             = var.env
  }

  # ZIP placeholder
  source_path = "s3://acc-api-s3-${var.aws_region}-${var.env}/deployments/${var.lambda_zip_name}"
  source_is_zip = true

  environment = {
    APP_NAME                 = "ACC",
    DB_SERVER                = "acc-life-dev.cnnvh0riluvk.us-west-2.rds.amazonaws.com",
    DB_NAME                  = "acc_life_dev",
    DB_USER                  = "accAdmin",
    DB_PASSWORD              = "AccL1fe.26",
    AWS_EMAIL_SOURCE         = "dayanna.barboza@sapiensdev.com"
    PHOTO_BUCKET_NAME        = "acc-life-photos"
    PICTURES_BUCKET_NAME     = "acc-user-media-us-west-2-dev"
    TOKEN_SECRET             = "09f26e402586e2faa8da4c98a35f1b20d6b033c6097befa8be3486a829587fe2f90a832bd3ff9d42710a4da095a2ce285b009f0c3730cd9b8e1af3eb84df6611"
  }
  
  log_retention_days = 14
  enable_xray        = true

  sns_topic_arn         = data.terraform_remote_state.infra.outputs.sns_topic_arn
}

module "acc_notifications" {
  source       = "../../modules/lambda_app"
  project      = var.project
  env          = var.env
  name         = "acc_notifications_lambda_dev"
  runtime      = "nodejs22.x"
  handler      = "dist/handlers/notifications.handler"
  architecture = "x86_64"
  memory_mb    = 256
  timeout_secs = 10
  # vpc_subnet_ids         = data.terraform_remote_state.infra.outputs.public_subnet_ids
  # security_group_ids = [data.terraform_remote_state.infra.outputs.security_group_id]
  aws_region    = var.aws_region
  lambda_zip_name = var.lambda_zip_name

  tags = {
    Project         = var.project
    Env             = var.env
  }

  # ZIP placeholder
  source_path = "s3://acc-api-s3-${var.aws_region}-${var.env}/deployments/${var.lambda_zip_name}"
  source_is_zip = true

  environment = {
    APP_NAME                 = "ACC",
    DB_SERVER                = "acc-life-dev.cnnvh0riluvk.us-west-2.rds.amazonaws.com",
    DB_NAME                  = "acc_life_dev",
    DB_USER                  = "accAdmin",
    DB_PASSWORD              = "AccL1fe.26",
    rds_db_secret            = "acc/dev/rds_postgres_db",
    AWS_EMAIL_SOURCE         = "info@acclifeapp.com"
    PHOTO_BUCKET_NAME        = "acc-life-photos"
    PICTURES_BUCKET_NAME     = "acc-user-media-us-west-2-dev"
    NOTIFICATIONS_QUEUE_URL  = aws_sqs_queue.notifications.id
    NOTIFICATIONS_QUEUE_ARN  = aws_sqs_queue.notifications.arn
    NOTIFICATIONS_DLQ_ARN    = aws_sqs_queue.notifications_dlq.arn
    TOKEN_SECRET             = "09f26e402586e2faa8da4c98a35f1b20d6b033c6097befa8be3486a829587fe2f90a832bd3ff9d42710a4da095a2ce285b009f0c3730cd9b8e1af3eb84df6611"
  }
  
  log_retention_days = 14
  enable_xray        = true

  extra_policy_json = local.notifications_queue_access_policy
  sns_topic_arn     = data.terraform_remote_state.infra.outputs.sns_topic_arn
}

resource "aws_lambda_event_source_mapping" "acc_notifications_sqs" {
  event_source_arn = aws_sqs_queue.notifications.arn
  function_name    = module.acc_notifications.function_arn
  batch_size       = 10
  enabled          = true
}

module "acc_locations" {
  source       = "../../modules/lambda_app"
  project      = var.project
  env          = var.env
  name         = "acc_locations_lambda_dev"
  runtime      = "nodejs22.x"
  handler      = "dist/handlers/location.handler"
  architecture = "x86_64"
  memory_mb    = 256
  timeout_secs = 10
  #vpc_subnet_ids         = data.terraform_remote_state.infra.outputs.public_subnet_ids
  #security_group_ids = [data.terraform_remote_state.infra.outputs.security_group_id]
  aws_region    = var.aws_region
  lambda_zip_name = var.lambda_zip_name

  tags = {
    Project         = var.project
    Env             = var.env
  }

  # ZIP placeholder
  source_path = "s3://acc-api-s3-${var.aws_region}-${var.env}/deployments/${var.lambda_zip_name}"
  source_is_zip = true

  environment = {
    APP_NAME        = "ACC"
    rds_db_secret   = "acc/dev/rds_postgres_db"
  }
  
  log_retention_days = 14
  enable_xray        = true

  sns_topic_arn         = data.terraform_remote_state.infra.outputs.sns_topic_arn
}

module "acc_pictures" {
  source       = "../../modules/lambda_app"
  project      = var.project
  env          = var.env
  name         = "acc_picture_lambda_dev"
  runtime      = "nodejs22.x"
  handler      = "dist/handlers/picture.handler"
  architecture = "x86_64"
  memory_mb    = 256
  timeout_secs = 10
  # vpc_subnet_ids         = data.terraform_remote_state.infra.outputs.public_subnet_ids
  # security_group_ids = [data.terraform_remote_state.infra.outputs.security_group_id]
  aws_region    = var.aws_region
  lambda_zip_name = var.lambda_zip_name

  tags = {
    Project         = var.project
    Env             = var.env
  }

  # ZIP placeholder
  source_path = "s3://acc-api-s3-${var.aws_region}-${var.env}/deployments/${var.lambda_zip_name}"
  source_is_zip = true

  environment = {
    APP_NAME                 = "ACC",
    DB_SERVER                = "acc-life-dev.cnnvh0riluvk.us-west-2.rds.amazonaws.com",
    DB_NAME                  = "acc_life_dev",
    DB_USER                  = "accAdmin",
    DB_PASSWORD              = "AccL1fe.26",
    rds_db_secret            = "acc/dev/rds_postgres_db"
    AWS_EMAIL_SOURCE         = "dayanna.barboza@sapiensdev.com"
    PHOTO_BUCKET_NAME        = "acc-life-photos"
    PICTURES_BUCKET_NAME     = "acc-user-media-us-west-2-dev"
    TOKEN_SECRET             = "09f26e402586e2faa8da4c98a35f1b20d6b033c6097befa8be3486a829587fe2f90a832bd3ff9d42710a4da095a2ce285b009f0c3730cd9b8e1af3eb84df6611"
  }
  
  log_retention_days = 14
  enable_xray        = true
  media_bucket_name  = data.terraform_remote_state.infra.outputs.media_bucket_name

  sns_topic_arn         = data.terraform_remote_state.infra.outputs.sns_topic_arn
}

module "acc_events" {
  source       = "../../modules/lambda_app"
  project      = var.project
  env          = var.env
  name         = "acc_event_lambda_dev"
  runtime      = "nodejs22.x"
  handler      = "dist/handlers/event.handler"
  architecture = "x86_64"
  memory_mb    = 256
  timeout_secs = 10
  # vpc_subnet_ids         = data.terraform_remote_state.infra.outputs.public_subnet_ids
  # security_group_ids = [data.terraform_remote_state.infra.outputs.security_group_id]
  aws_region    = var.aws_region
  lambda_zip_name = var.lambda_zip_name

  tags = {
    Project         = var.project
    Env             = var.env
  }

  # ZIP placeholder
  source_path = "s3://acc-api-s3-${var.aws_region}-${var.env}/deployments/${var.lambda_zip_name}"
  source_is_zip = true

  environment = {
    APP_NAME                 = "ACC",
    DB_SERVER                = "acc-life-dev.cnnvh0riluvk.us-west-2.rds.amazonaws.com",
    DB_NAME                  = "acc_life_dev",
    DB_USER                  = "accAdmin",
    DB_PASSWORD              = "AccL1fe.26",
    rds_db_secret            = "acc/dev/rds_postgres_db"
    AWS_EMAIL_SOURCE         = "dayanna.barboza@sapiensdev.com"
    PHOTO_BUCKET_NAME        = "acc-life-photos"
    PICTURES_BUCKET_NAME     = "acc-user-media-us-west-2-dev"
    TOKEN_SECRET             = "09f26e402586e2faa8da4c98a35f1b20d6b033c6097befa8be3486a829587fe2f90a832bd3ff9d42710a4da095a2ce285b009f0c3730cd9b8e1af3eb84df6611"
  }
  
  log_retention_days = 14
  enable_xray        = true
  media_bucket_name  = data.terraform_remote_state.infra.outputs.media_bucket_name

  sns_topic_arn         = data.terraform_remote_state.infra.outputs.sns_topic_arn
}


# ------------------------- Base API Gateway -----------------------------------------
# this just needs to be created once.

resource "aws_api_gateway_rest_api" "main" {
  name        = "ACC-life-apis-${var.env}"
  description = "API Gateway for all ACC-life backend endpoints"
  tags = {
    Team = "SapiensDev"
  }
}

resource "aws_api_gateway_resource" "api" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  parent_id   = aws_api_gateway_rest_api.main.root_resource_id
  path_part   = "api"
}

# --------------------------------------------------------------------------

module "api_gateway" {
  source         = "../../modules/api_gateway"
  rest_api_id    = aws_api_gateway_rest_api.main.id
  root_parent_id = aws_api_gateway_resource.api.id
}

locals {
  methods_map = {
    users_post = {
      resource_id   = module.api_gateway.users_resource_id
      http_method   = "POST"
      authorization = "NONE"
    }
    user_by_id_get = {
      resource_id   = module.api_gateway.user_by_id_resource_id
      http_method   = "GET"
      authorization = "NONE"
    } 
    users_all_get = {
      resource_id   = module.api_gateway.users_resource_id
      http_method   = "GET"
      authorization = "NONE"
    }
    users_put = {
      resource_id   = module.api_gateway.users_resource_id
      http_method   = "PUT"
      authorization = "NONE"
    }
    activate_user_put = {
      resource_id   = module.api_gateway.user_activate_user_id
      http_method   = "PUT"
      authorization = "NONE"
    }   
    auth_post = {
      resource_id   = module.api_gateway.auth_resource_id
      http_method   = "POST"
      authorization = "NONE"
    }   
    generate_sns_post = {
      resource_id   = module.api_gateway.generate_sns_resource_id
      http_method   = "POST"
      authorization = "NONE"
    }   
    enable_sns_put = {
      resource_id   = module.api_gateway.enable_sns_resource_id
      http_method   = "PUT"
      authorization = "NONE"
    }   
    validate_post = {
      resource_id   = module.api_gateway.validate_sns_resource_id
      http_method   = "POST"
      authorization = "NONE"
    }
    generate_qr_get = {
      resource_id   = module.api_gateway.generate_qr_event_user_resource_id
      http_method   = "GET"
      authorization = "NONE"
    } 
    validate_qr_post = {
      resource_id   = module.api_gateway.validate_qr_resource_id
      http_method   = "POST"
      authorization = "NONE"
    }
    forgot_password_get = {
      resource_id   = module.api_gateway.forgot_password_email_resource_id
      http_method   = "GET"
      authorization = "NONE"
    } 
    validate_reset_password_get = {
      resource_id   = module.api_gateway.validate_reset_password_resource_id
      http_method   = "GET"
      authorization = "NONE"
    } 
    reset_password_post = {
      resource_id   = module.api_gateway.reset_password_resource_id
      http_method   = "POST"
      authorization = "NONE"
    } 
    confirm_email_get = {
      resource_id   = module.api_gateway.confirm_email_by_email_resource_id
      http_method   = "GET"
      authorization = "NONE"
    } 
    provincias_get = {
      resource_id   = module.api_gateway.provincias_resource_id
      http_method   = "GET"
      authorization = "NONE"
    }
    provincias_id_get = {
      resource_id   = module.api_gateway.provincias_id_resource_id
      http_method   = "GET"
      authorization = "NONE"
    }
    provincias_id_cantones_get = {
      resource_id   = module.api_gateway.provincias_id_cantones_resource_id
      http_method   = "GET"
      authorization = "NONE"
    }
    cantones_id_distritos_get = {
      resource_id   = module.api_gateway.cantones_id_distritos_resource_id
      http_method   = "GET"
      authorization = "NONE"
    }
    pictures_type_get = {
      resource_id   = module.api_gateway.pictures_type_resource_id
      http_method   = "GET"
      authorization = "NONE"
    }
    pictures_type_id_get = {
      resource_id   = module.api_gateway.pictures_type_id_resource_id
      http_method   = "GET"
      authorization = "NONE"
    }
    events_get = {
      resource_id   = module.api_gateway.events_resource_id
      http_method   = "GET"
      authorization = "NONE"
    }
    events_id_get = {
      resource_id   = module.api_gateway.events_id_resource_id
      http_method   = "GET"
      authorization = "NONE"
    }
    # Add more as needed
  }
}
module "api_gateway_method" {
  source      = "../../modules/api_gateway_method"
  rest_api_id = aws_api_gateway_rest_api.main.id
  methods_map     = local.methods_map
}

# === API Gateway Integration ===

# -----------------------------USERS----------------------------------------

resource "aws_api_gateway_integration" "users_post" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.users_resource_id
  http_method             = "POST"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_users.function_arn}/invocations"
}

resource "aws_api_gateway_integration" "user_by_id_get" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.user_by_id_resource_id
  http_method             = "GET"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_users.function_arn}/invocations"
}

resource "aws_api_gateway_integration" "users_all_get" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.users_resource_id
  http_method             = "GET"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_users.function_arn}/invocations"
}

resource "aws_api_gateway_integration" "users_put" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.users_resource_id
  http_method             = "PUT"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_users.function_arn}/invocations"
}

resource "aws_api_gateway_integration" "activate_user_put" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.user_activate_user_id
  http_method             = "PUT"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_users.function_arn}/invocations"
}

# -----------------------------AUTH---------------------------------------

resource "aws_api_gateway_integration" "user_authentication" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.auth_resource_id
  http_method             = "POST"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_auth.function_arn}/invocations"
}

# ---------------------------TWO FA----------------------------------------

resource "aws_api_gateway_integration" "generate_sns" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.generate_sns_resource_id
  http_method             = "POST"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_twofa.function_arn}/invocations"
}

resource "aws_api_gateway_integration" "enable_sns" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.enable_sns_resource_id
  http_method             = "PUT"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_twofa.function_arn}/invocations"
}

resource "aws_api_gateway_integration" "validate_sns" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.validate_sns_resource_id
  http_method             = "POST"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_twofa.function_arn}/invocations"
}

resource "aws_api_gateway_integration" "generate_qr" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.generate_qr_event_user_resource_id
  http_method             = "GET"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_twofa.function_arn}/invocations"
}

resource "aws_api_gateway_integration" "validate_qr" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.validate_qr_resource_id
  http_method             = "POST"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_twofa.function_arn}/invocations"
}


# -----------------------------NOTIFICATIONS---------------------------------------

resource "aws_api_gateway_integration" "forgot_password" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.forgot_password_email_resource_id
  http_method             = "GET"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_notifications.function_arn}/invocations"
}

resource "aws_api_gateway_integration" "validate_reset_password" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.validate_reset_password_resource_id
  http_method             = "GET"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_notifications.function_arn}/invocations"
}

resource "aws_api_gateway_integration" "reset_password" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.reset_password_resource_id
  http_method             = "POST"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_notifications.function_arn}/invocations"
}

resource "aws_api_gateway_integration" "confirm_email" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.confirm_email_by_email_resource_id
  http_method             = "GET"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_notifications.function_arn}/invocations"
}

# --------------------------- Location----------------------------------------

resource "aws_api_gateway_integration" "provincias_get" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.provincias_resource_id
  http_method             = "GET"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_locations.function_arn}/invocations"
}

resource "aws_api_gateway_integration" "provincias_id_get" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.provincias_id_resource_id
  http_method             = "GET"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_locations.function_arn}/invocations"
}

resource "aws_api_gateway_integration" "provincias_id_cantones_get" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.provincias_id_cantones_resource_id
  http_method             = "GET"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_locations.function_arn}/invocations"
}

resource "aws_api_gateway_integration" "cantones_id_distritos_get" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.cantones_id_distritos_resource_id
  http_method             = "GET"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_locations.function_arn}/invocations"
}

# -----------------------------PICTURES----------------------------------------

resource "aws_api_gateway_integration" "pictures_type_get" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.pictures_type_resource_id
  http_method             = "GET"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_pictures.function_arn}/invocations"
}

resource "aws_api_gateway_integration" "pictures_type_id_get" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.pictures_type_id_resource_id
  http_method             = "GET"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_pictures.function_arn}/invocations"
}

# -----------------------------EVENTS----------------------------------------
resource "aws_api_gateway_integration" "events_get" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.events_resource_id
  http_method             = "GET"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_events.function_arn}/invocations"
}


resource "aws_api_gateway_integration" "events_id_get" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.events_id_resource_id
  http_method             = "GET"
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri = "arn:aws:apigateway:${var.aws_region}:lambda:path/2015-03-31/functions/${module.acc_events.function_arn}/invocations"
}


# ========== Lambda Permission for API Gateway ==========

# -----------------------------USERS--------------------------------------
resource "aws_lambda_permission" "users_post" {
  statement_id  = "AllowAPIGatewayInvokePostUser"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_users.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

resource "aws_lambda_permission" "user_by_id_get" {
  statement_id  = "AllowAPIGatewayInvokeUserByIdGet"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_users.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

resource "aws_lambda_permission" "user_all_get" {
  statement_id  = "AllowAPIGatewayInvokeUserByIdGet2"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_users.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

resource "aws_lambda_permission" "users_put" {
  statement_id  = "AllowAPIGatewayInvokePutUser"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_users.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

resource "aws_lambda_permission" "activate_users_put" {
  statement_id  = "AllowAPIGatewayInvokePutUser2"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_users.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

# -----------------------------AUTH---------------------------------------
resource "aws_lambda_permission" "auth_post" {
  statement_id  = "AllowAPIGatewayInvokePostUser"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_auth.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

# ----------------------------TWOFA---------------------------------------
resource "aws_lambda_permission" "enable_sns_put" {
  statement_id  = "AllowAPIGatewayInvokePutUser"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_twofa.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

resource "aws_lambda_permission" "generate_sns_post" {
  statement_id  = "AllowAPIGatewayInvokePostUser"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_twofa.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

resource "aws_lambda_permission" "validate_sns_post" {
  statement_id  = "AllowAPIGatewayInvokePostUser2"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_twofa.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

resource "aws_lambda_permission" "generate_qr_get" {
  statement_id  = "AllowAPIGatewayInvokeGenerateQRGet"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_twofa.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

resource "aws_lambda_permission" "validate_qr_post" {
  statement_id  = "AllowAPIGatewayInvokePostValidateQR"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_twofa.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

# ----------------------------LOCATIONS---------------------------------------

resource "aws_lambda_permission" "provincias_get" {
  statement_id  = "AllowAPIGatewayInvokeProvinciasGet"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_locations.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

resource "aws_lambda_permission" "provincias_id_cantones_get" {
  statement_id  = "AllowAPIGatewayInvokeProvinciasIdCantonesGet"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_locations.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

resource "aws_lambda_permission" "cantones_id_distritos_get" {
  statement_id  = "AllowAPIGatewayInvokeCantonesIdDistritosGet"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_locations.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

# -----------------------------NOTIFICATIONS---------------------------------------
resource "aws_lambda_permission" "forgot_password_get" {
  statement_id  = "AllowAPIGatewayInvokeForgotPasswordGet"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_notifications.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

resource "aws_lambda_permission" "validate_reset_password_get" {
  statement_id  = "AllowAPIGatewayInvokeValidateForgotPasswordGet"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_notifications.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

resource "aws_lambda_permission" "reset_password_post" {
  statement_id  = "AllowAPIGatewayInvokePostResetPassword"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_notifications.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

resource "aws_lambda_permission" "confirm_email_get" {
  statement_id  = "AllowAPIGatewayInvokeConfirmEmailGet"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_notifications.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

# -----------------------------PICTURES--------------------------------------
resource "aws_lambda_permission" "pictures_type_get" {
  statement_id  = "AllowAPIGatewayInvokePicturesTypeGet"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_pictures.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

resource "aws_lambda_permission" "pictures_type_id_get" {
  statement_id  = "AllowAPIGatewayInvokePicturesTypeIdGet"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_pictures.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

# -----------------------------EVENTS--------------------------------------
resource "aws_lambda_permission" "events_get" {
  statement_id  = "AllowAPIGatewayInvokeEventsGet"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_events.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

resource "aws_lambda_permission" "events_id_get" {
  statement_id  = "AllowAPIGatewayInvokeEventsIdGet"
  action        = "lambda:InvokeFunction"
  function_name = module.acc_events.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}


# === CORS (OPTIONS) Support for All Resources ===

# ----------------------------USERS--------------------------------------
resource "aws_api_gateway_method" "users_options" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = module.api_gateway.users_resource_id
  http_method   = "OPTIONS"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "users_options_mock" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.users_resource_id
  http_method             = aws_api_gateway_method.users_options.http_method
  type                    = "MOCK"
  request_templates = {
    "application/json" = "{\"statusCode\": 200}"
  }
}

resource "aws_api_gateway_method_response" "users_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.users_resource_id
  http_method = aws_api_gateway_method.users_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = true
    "method.response.header.Access-Control-Allow-Origin"  = true
    "method.response.header.Access-Control-Allow-Methods" = true
  }
}

resource "aws_api_gateway_integration_response" "users_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.users_resource_id
  http_method = aws_api_gateway_method.users_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
    "method.response.header.Access-Control-Allow-Origin"  = "'*'"
    "method.response.header.Access-Control-Allow-Methods" = "'GET,POST,PUT,DELETE,OPTIONS'"
  }
  response_templates = {
    "application/json" = ""
  }
}

resource "aws_api_gateway_method" "user_by_id_options" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = module.api_gateway.user_by_id_resource_id
  http_method   = "OPTIONS"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "user_by_id_options_mock" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.user_by_id_resource_id
  http_method             = aws_api_gateway_method.user_by_id_options.http_method
  type                    = "MOCK"
  request_templates = {
    "application/json" = "{\"statusCode\": 200}"
  }
}

resource "aws_api_gateway_method_response" "user_by_id_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.user_by_id_resource_id
  http_method = aws_api_gateway_method.user_by_id_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = true
    "method.response.header.Access-Control-Allow-Origin"  = true
    "method.response.header.Access-Control-Allow-Methods" = true
  }
}

resource "aws_api_gateway_integration_response" "user_by_id_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.user_by_id_resource_id
  http_method = aws_api_gateway_method.user_by_id_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
    "method.response.header.Access-Control-Allow-Origin"  = "'*'"
    "method.response.header.Access-Control-Allow-Methods" = "'GET,POST,PUT,DELETE,OPTIONS'"
  }
  response_templates = {
    "application/json" = ""
  }
}

resource "aws_api_gateway_method" "activate_user_options" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = module.api_gateway.user_activate_user_id
  http_method   = "OPTIONS"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "activat_user_options_mock" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.user_activate_user_id
  http_method             = aws_api_gateway_method.activate_user_options.http_method
  type                    = "MOCK"
  request_templates = {
    "application/json" = "{\"statusCode\": 200}"
  }
}

resource "aws_api_gateway_method_response" "activate_user_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.user_activate_user_id
  http_method = aws_api_gateway_method.activate_user_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = true
    "method.response.header.Access-Control-Allow-Origin"  = true
    "method.response.header.Access-Control-Allow-Methods" = true
  }
}

resource "aws_api_gateway_integration_response" "activate_user_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.user_activate_user_id
  http_method = aws_api_gateway_method.activate_user_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
    "method.response.header.Access-Control-Allow-Origin"  = "'*'"
    "method.response.header.Access-Control-Allow-Methods" = "'GET,POST,PUT,DELETE,OPTIONS'"
  }
  response_templates = {
    "application/json" = ""
  }
}

# -----------------------------AUTH---------------------------------------

resource "aws_api_gateway_method" "auth_options" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = module.api_gateway.auth_resource_id
  http_method   = "OPTIONS"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "auth_options_mock" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.auth_resource_id
  http_method             = aws_api_gateway_method.auth_options.http_method
  type                    = "MOCK"
  request_templates = {
    "application/json" = "{\"statusCode\": 200}"
  }
}

resource "aws_api_gateway_method_response" "auth_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.auth_resource_id
  http_method = aws_api_gateway_method.auth_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = true
    "method.response.header.Access-Control-Allow-Origin"  = true
    "method.response.header.Access-Control-Allow-Methods" = true
  }
}

resource "aws_api_gateway_integration_response" "auth_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.auth_resource_id
  http_method = aws_api_gateway_method.auth_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
    "method.response.header.Access-Control-Allow-Origin"  = "'*'"
    "method.response.header.Access-Control-Allow-Methods" = "'GET,POST,PUT,DELETE,OPTIONS'"
  }
  response_templates = {
    "application/json" = ""
  }

  depends_on = [
    aws_api_gateway_integration.auth_options_mock,
    aws_api_gateway_method_response.auth_options
  ]
}

# -----------------------------NOTIFICATIONS--------------------------------------

resource "aws_api_gateway_method" "forgot_password_options" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = module.api_gateway.forgot_password_email_resource_id
  http_method   = "OPTIONS"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "forgot_password_options_mock" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.forgot_password_email_resource_id
  http_method             = aws_api_gateway_method.forgot_password_options.http_method
  type                    = "MOCK"
  request_templates = {
    "application/json" = "{\"statusCode\": 200}"
  }
}

resource "aws_api_gateway_method_response" "forgot_password_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.forgot_password_email_resource_id
  http_method = aws_api_gateway_method.forgot_password_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = true
    "method.response.header.Access-Control-Allow-Origin"  = true
    "method.response.header.Access-Control-Allow-Methods" = true
  }
}

resource "aws_api_gateway_integration_response" "forgot_password_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.forgot_password_email_resource_id
  http_method = aws_api_gateway_method.forgot_password_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
    "method.response.header.Access-Control-Allow-Origin"  = "'*'"
    "method.response.header.Access-Control-Allow-Methods" = "'GET,POST,PUT,DELETE,OPTIONS'"
  }
  response_templates = {
    "application/json" = ""
  }

  depends_on = [
    aws_api_gateway_integration.forgot_password_options_mock,
    aws_api_gateway_method_response.forgot_password_options
  ]
}

resource "aws_api_gateway_method" "validate_reset_password_options" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = module.api_gateway.validate_reset_password_resource_id
  http_method   = "OPTIONS"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "validate_reset_password_options_mock" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.validate_reset_password_resource_id
  http_method             = aws_api_gateway_method.validate_reset_password_options.http_method
  type                    = "MOCK"
  request_templates = {
    "application/json" = "{\"statusCode\": 200}"
  }
}

resource "aws_api_gateway_method_response" "validate_reset_password_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.validate_reset_password_resource_id
  http_method = aws_api_gateway_method.validate_reset_password_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = true
    "method.response.header.Access-Control-Allow-Origin"  = true
    "method.response.header.Access-Control-Allow-Methods" = true
  }
}

resource "aws_api_gateway_integration_response" "validate_reset_password_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.validate_reset_password_resource_id
  http_method = aws_api_gateway_method.validate_reset_password_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
    "method.response.header.Access-Control-Allow-Origin"  = "'*'"
    "method.response.header.Access-Control-Allow-Methods" = "'GET,POST,PUT,DELETE,OPTIONS'"
  }
  response_templates = {
    "application/json" = ""
  }

  depends_on = [
    aws_api_gateway_integration.validate_reset_password_options_mock,
    aws_api_gateway_method_response.validate_reset_password_options
  ]
}

resource "aws_api_gateway_method" "reset_password_options" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = module.api_gateway.reset_password_resource_id
  http_method   = "OPTIONS"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "reset_password_options_mock" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.reset_password_resource_id
  http_method             = aws_api_gateway_method.reset_password_options.http_method
  type                    = "MOCK"
  request_templates = {
    "application/json" = "{\"statusCode\": 200}"
  }
}

resource "aws_api_gateway_method_response" "reset_password_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.reset_password_resource_id
  http_method = aws_api_gateway_method.reset_password_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = true
    "method.response.header.Access-Control-Allow-Origin"  = true
    "method.response.header.Access-Control-Allow-Methods" = true
  }
}

resource "aws_api_gateway_integration_response" "reset_password_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.reset_password_resource_id
  http_method = aws_api_gateway_method.reset_password_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
    "method.response.header.Access-Control-Allow-Origin"  = "'*'"
    "method.response.header.Access-Control-Allow-Methods" = "'GET,POST,PUT,DELETE,OPTIONS'"
  }
  response_templates = {
    "application/json" = ""
  }

  depends_on = [
    aws_api_gateway_integration.reset_password_options_mock,
    aws_api_gateway_method_response.reset_password_options
  ]
}

resource "aws_api_gateway_method" "confirm_email_options" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = module.api_gateway.confirm_email_by_email_resource_id
  http_method   = "OPTIONS"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "confirm_email_options_mock" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.confirm_email_by_email_resource_id
  http_method             = aws_api_gateway_method.confirm_email_options.http_method
  type                    = "MOCK"
  request_templates = {
    "application/json" = "{\"statusCode\": 200}"
  }
}

resource "aws_api_gateway_method_response" "confirm_email_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.confirm_email_by_email_resource_id
  http_method = aws_api_gateway_method.confirm_email_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = true
    "method.response.header.Access-Control-Allow-Origin"  = true
    "method.response.header.Access-Control-Allow-Methods" = true
  }
}

resource "aws_api_gateway_integration_response" "confirm_email_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.confirm_email_by_email_resource_id
  http_method = aws_api_gateway_method.confirm_email_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
    "method.response.header.Access-Control-Allow-Origin"  = "'*'"
    "method.response.header.Access-Control-Allow-Methods" = "'GET,POST,PUT,DELETE,OPTIONS'"
  }
  response_templates = {
    "application/json" = ""
  }

  depends_on = [
    aws_api_gateway_integration.confirm_email_options_mock,
    aws_api_gateway_method_response.confirm_email_options
  ]
}


# -----------------------------TWO FA---------------------------------------

resource "aws_api_gateway_method" "enable_sns_options" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = module.api_gateway.enable_sns_resource_id
  http_method   = "OPTIONS"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "enable_sns_options_mock" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.enable_sns_resource_id
  http_method             = aws_api_gateway_method.enable_sns_options.http_method
  type                    = "MOCK"
  request_templates = {
    "application/json" = "{\"statusCode\": 200}"
  }
}

resource "aws_api_gateway_method_response" "enable_sns_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.enable_sns_resource_id
  http_method = aws_api_gateway_method.enable_sns_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = true
    "method.response.header.Access-Control-Allow-Origin"  = true
    "method.response.header.Access-Control-Allow-Methods" = true
  }
}

resource "aws_api_gateway_integration_response" "enable_sns_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.enable_sns_resource_id
  http_method = aws_api_gateway_method.enable_sns_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
    "method.response.header.Access-Control-Allow-Origin"  = "'*'"
    "method.response.header.Access-Control-Allow-Methods" = "'GET,POST,PUT,DELETE,OPTIONS'"
  }
  response_templates = {
    "application/json" = ""
  }

  depends_on = [
    aws_api_gateway_integration.enable_sns_options_mock,
    aws_api_gateway_method_response.enable_sns_options
  ]
}

resource "aws_api_gateway_method" "generate_sns_options" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = module.api_gateway.generate_sns_resource_id
  http_method   = "OPTIONS"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "generate_sns_options_mock" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.generate_sns_resource_id
  http_method             = aws_api_gateway_method.generate_sns_options.http_method
  type                    = "MOCK"
  request_templates = {
    "application/json" = "{\"statusCode\": 200}"
  }
}

resource "aws_api_gateway_method_response" "generate_sns_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.generate_sns_resource_id
  http_method = aws_api_gateway_method.generate_sns_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = true
    "method.response.header.Access-Control-Allow-Origin"  = true
    "method.response.header.Access-Control-Allow-Methods" = true
  }
}

resource "aws_api_gateway_integration_response" "generate_sns_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.generate_sns_resource_id
  http_method = aws_api_gateway_method.generate_sns_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
    "method.response.header.Access-Control-Allow-Origin"  = "'*'"
    "method.response.header.Access-Control-Allow-Methods" = "'GET,POST,PUT,DELETE,OPTIONS'"
  }
  response_templates = {
    "application/json" = ""
  }

  depends_on = [
    aws_api_gateway_integration.generate_sns_options_mock,
    aws_api_gateway_method_response.generate_sns_options
  ]
}

resource "aws_api_gateway_method" "validate_sns_options" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = module.api_gateway.validate_sns_resource_id
  http_method   = "OPTIONS"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "validate_sns_options_mock" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.validate_sns_resource_id
  http_method             = aws_api_gateway_method.validate_sns_options.http_method
  type                    = "MOCK"
  request_templates = {
    "application/json" = "{\"statusCode\": 200}"
  }
}

resource "aws_api_gateway_method_response" "validate_sns_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.validate_sns_resource_id
  http_method = aws_api_gateway_method.validate_sns_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = true
    "method.response.header.Access-Control-Allow-Origin"  = true
    "method.response.header.Access-Control-Allow-Methods" = true
  }
}

resource "aws_api_gateway_integration_response" "validate_sns_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.validate_sns_resource_id
  http_method = aws_api_gateway_method.validate_sns_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
    "method.response.header.Access-Control-Allow-Origin"  = "'*'"
    "method.response.header.Access-Control-Allow-Methods" = "'GET,POST,PUT,DELETE,OPTIONS'"
  }
  response_templates = {
    "application/json" = ""
  }

  depends_on = [
    aws_api_gateway_integration.validate_sns_options_mock,
    aws_api_gateway_method_response.validate_sns_options
  ]
}

resource "aws_api_gateway_method" "generate_qr_options" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = module.api_gateway.generate_qr_event_user_resource_id
  http_method   = "OPTIONS"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "generate_qr_options_mock" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.generate_qr_event_user_resource_id
  http_method             = aws_api_gateway_method.generate_qr_options.http_method
  type                    = "MOCK"
  request_templates = {
    "application/json" = "{\"statusCode\": 200}"
  }
}

resource "aws_api_gateway_method_response" "generate_qr_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.generate_qr_event_user_resource_id
  http_method = aws_api_gateway_method.generate_qr_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = true
    "method.response.header.Access-Control-Allow-Origin"  = true
    "method.response.header.Access-Control-Allow-Methods" = true
  }
}

resource "aws_api_gateway_integration_response" "generate_qr_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.generate_qr_event_user_resource_id
  http_method = aws_api_gateway_method.generate_qr_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
    "method.response.header.Access-Control-Allow-Origin"  = "'*'"
    "method.response.header.Access-Control-Allow-Methods" = "'GET,POST,PUT,DELETE,OPTIONS'"
  }
  response_templates = {
    "application/json" = ""
  }

  depends_on = [
    aws_api_gateway_integration.generate_qr_options_mock,
    aws_api_gateway_method_response.generate_qr_options
  ]
}

resource "aws_api_gateway_method" "validate_qr_options" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = module.api_gateway.validate_qr_resource_id
  http_method   = "OPTIONS"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "validate_qr_options_mock" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.validate_qr_resource_id
  http_method             = aws_api_gateway_method.validate_qr_options.http_method
  type                    = "MOCK"
  request_templates = {
    "application/json" = "{\"statusCode\": 200}"
  }
}

resource "aws_api_gateway_method_response" "validate_qr_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.validate_qr_resource_id
  http_method = aws_api_gateway_method.validate_qr_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = true
    "method.response.header.Access-Control-Allow-Origin"  = true
    "method.response.header.Access-Control-Allow-Methods" = true
  }
}

resource "aws_api_gateway_integration_response" "validate_qr_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.validate_qr_resource_id
  http_method = aws_api_gateway_method.validate_qr_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
    "method.response.header.Access-Control-Allow-Origin"  = "'*'"
    "method.response.header.Access-Control-Allow-Methods" = "'GET,POST,PUT,DELETE,OPTIONS'"
  }
  response_templates = {
    "application/json" = ""
  }

  depends_on = [
    aws_api_gateway_integration.validate_qr_options_mock,
    aws_api_gateway_method_response.validate_qr_options
  ]
}

# ======================= Locations ===========================

resource "aws_api_gateway_method" "provincias_options" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = module.api_gateway.provincias_resource_id
  http_method   = "OPTIONS"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "provincias_options_mock" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.provincias_resource_id
  http_method             = aws_api_gateway_method.provincias_options.http_method
  type                    = "MOCK"
  request_templates = {
    "application/json" = "{\"statusCode\": 200}"
  }
}

resource "aws_api_gateway_method_response" "provincias_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.provincias_resource_id
  http_method = aws_api_gateway_method.provincias_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = true
    "method.response.header.Access-Control-Allow-Origin"  = true
    "method.response.header.Access-Control-Allow-Methods" = true
  }
}

resource "aws_api_gateway_integration_response" "provincias_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.provincias_resource_id
  http_method = aws_api_gateway_method.provincias_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
    "method.response.header.Access-Control-Allow-Origin"  = "'*'"
    "method.response.header.Access-Control-Allow-Methods" = "'GET,POST,PUT,DELETE,OPTIONS'"
  }
  response_templates = {
    "application/json" = ""
  }

  depends_on = [
    aws_api_gateway_integration.provincias_options_mock,
    aws_api_gateway_method_response.provincias_options
  ]
}

resource "aws_api_gateway_method" "provincias_id_cantones_options" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = module.api_gateway.provincias_id_cantones_resource_id
  http_method   = "OPTIONS"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "provincias_id_cantones_options_mock" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.provincias_id_cantones_resource_id
  http_method             = aws_api_gateway_method.provincias_id_cantones_options.http_method
  type                    = "MOCK"
  request_templates = {
    "application/json" = "{\"statusCode\": 200}"
  }
}

resource "aws_api_gateway_method_response" "provincias_id_cantones_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.provincias_id_cantones_resource_id
  http_method = aws_api_gateway_method.provincias_id_cantones_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = true
    "method.response.header.Access-Control-Allow-Origin"  = true
    "method.response.header.Access-Control-Allow-Methods" = true
  }
}

resource "aws_api_gateway_integration_response" "provincias_id_cantones_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.provincias_id_cantones_resource_id
  http_method = aws_api_gateway_method.provincias_id_cantones_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
    "method.response.header.Access-Control-Allow-Origin"  = "'*'"
    "method.response.header.Access-Control-Allow-Methods" = "'GET,POST,PUT,DELETE,OPTIONS'"
  }
  response_templates = {
    "application/json" = ""
  }

  depends_on = [
    aws_api_gateway_integration.provincias_id_cantones_options_mock,
    aws_api_gateway_method_response.provincias_id_cantones_options
  ]
}

resource "aws_api_gateway_method" "cantones_id_distritos_options" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = module.api_gateway.cantones_id_distritos_resource_id
  http_method   = "OPTIONS"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "cantones_id_distritos_options_mock" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.cantones_id_distritos_resource_id
  http_method             = aws_api_gateway_method.cantones_id_distritos_options.http_method
  type                    = "MOCK"
  request_templates = {
    "application/json" = "{\"statusCode\": 200}"
  }
}

resource "aws_api_gateway_method_response" "cantones_id_distritos_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.cantones_id_distritos_resource_id
  http_method = aws_api_gateway_method.cantones_id_distritos_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = true
    "method.response.header.Access-Control-Allow-Origin"  = true
    "method.response.header.Access-Control-Allow-Methods" = true
  }
}

resource "aws_api_gateway_integration_response" "cantones_id_distritos_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.cantones_id_distritos_resource_id
  http_method = aws_api_gateway_method.cantones_id_distritos_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
    "method.response.header.Access-Control-Allow-Origin"  = "'*'"
    "method.response.header.Access-Control-Allow-Methods" = "'GET,POST,PUT,DELETE,OPTIONS'"
  }
  response_templates = {
    "application/json" = ""
  }

  depends_on = [
    aws_api_gateway_integration.cantones_id_distritos_options_mock,
    aws_api_gateway_method_response.cantones_id_distritos_options
  ]
}

# -----------------------------PICTURES---------------------------------------

resource "aws_api_gateway_method" "pictures_type_options" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = module.api_gateway.pictures_type_resource_id
  http_method   = "OPTIONS"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "pictures_type_mock" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.pictures_type_resource_id
  http_method             = aws_api_gateway_method.pictures_type_options.http_method
  type                    = "MOCK"
  request_templates = {
    "application/json" = "{\"statusCode\": 200}"
  }
}

resource "aws_api_gateway_method_response" "pictures_type_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.pictures_type_resource_id
  http_method = aws_api_gateway_method.pictures_type_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = true
    "method.response.header.Access-Control-Allow-Origin"  = true
    "method.response.header.Access-Control-Allow-Methods" = true
  }
}

resource "aws_api_gateway_integration_response" "pictures_type_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.pictures_type_resource_id
  http_method = aws_api_gateway_method.pictures_type_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
    "method.response.header.Access-Control-Allow-Origin"  = "'*'"
    "method.response.header.Access-Control-Allow-Methods" = "'GET,POST,PUT,DELETE,OPTIONS'"
  }
  response_templates = {
    "application/json" = ""
  }

  depends_on = [
    aws_api_gateway_integration.pictures_type_mock,
    aws_api_gateway_method_response.pictures_type_options
  ]
}

resource "aws_api_gateway_method" "pictures_type_id_options" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = module.api_gateway.pictures_type_id_resource_id
  http_method   = "OPTIONS"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "pictures_type_id_mock" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.pictures_type_id_resource_id
  http_method             = aws_api_gateway_method.pictures_type_id_options.http_method
  type                    = "MOCK"
  request_templates = {
    "application/json" = "{\"statusCode\": 200}"
  }
}

resource "aws_api_gateway_method_response" "pictures_type_id_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.pictures_type_id_resource_id
  http_method = aws_api_gateway_method.pictures_type_id_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = true
    "method.response.header.Access-Control-Allow-Origin"  = true
    "method.response.header.Access-Control-Allow-Methods" = true
  }
}

resource "aws_api_gateway_integration_response" "pictures_type_id_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.pictures_type_id_resource_id
  http_method = aws_api_gateway_method.pictures_type_id_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
    "method.response.header.Access-Control-Allow-Origin"  = "'*'"
    "method.response.header.Access-Control-Allow-Methods" = "'GET,POST,PUT,DELETE,OPTIONS'"
  }
  response_templates = {
    "application/json" = ""
  }

  depends_on = [
    aws_api_gateway_integration.pictures_type_id_mock,
    aws_api_gateway_method_response.pictures_type_id_options
  ]
}

# -----------------------------EVENTS---------------------------------------

resource "aws_api_gateway_method" "events_options" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = module.api_gateway.events_resource_id
  http_method   = "OPTIONS"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "events_mock" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.events_resource_id
  http_method             = aws_api_gateway_method.events_options.http_method
  type                    = "MOCK"
  request_templates = {
    "application/json" = "{\"statusCode\": 200}"
  }
}

resource "aws_api_gateway_method_response" "events_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.events_resource_id
  http_method = aws_api_gateway_method.events_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = true
    "method.response.header.Access-Control-Allow-Origin"  = true
    "method.response.header.Access-Control-Allow-Methods" = true
  }
}

resource "aws_api_gateway_integration_response" "events_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.events_resource_id
  http_method = aws_api_gateway_method.events_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
    "method.response.header.Access-Control-Allow-Origin"  = "'*'"
    "method.response.header.Access-Control-Allow-Methods" = "'GET,POST,PUT,DELETE,OPTIONS'"
  }
  response_templates = {
    "application/json" = ""
  }

  depends_on = [
    aws_api_gateway_integration.events_mock,
    aws_api_gateway_method_response.events_options
  ]
}

resource "aws_api_gateway_method" "events_id_options" {
  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = module.api_gateway.events_id_resource_id
  http_method   = "OPTIONS"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "events_id_mock" {
  rest_api_id             = aws_api_gateway_rest_api.main.id
  resource_id             = module.api_gateway.events_id_resource_id
  http_method             = aws_api_gateway_method.events_id_options.http_method
  type                    = "MOCK"
  request_templates = {
    "application/json" = "{\"statusCode\": 200}"
  }
}

resource "aws_api_gateway_method_response" "events_id_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.events_id_resource_id
  http_method = aws_api_gateway_method.events_id_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = true
    "method.response.header.Access-Control-Allow-Origin"  = true
    "method.response.header.Access-Control-Allow-Methods" = true
  }
}

resource "aws_api_gateway_integration_response" "events_id_options" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = module.api_gateway.events_id_resource_id
  http_method = aws_api_gateway_method.events_id_options.http_method
  status_code = "200"
  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = "'Content-Type,X-Amz-Date,Authorization,X-Api-Key'"
    "method.response.header.Access-Control-Allow-Origin"  = "'*'"
    "method.response.header.Access-Control-Allow-Methods" = "'GET,POST,PUT,DELETE,OPTIONS'"
  }
  response_templates = {
    "application/json" = ""
  }

  depends_on = [
    aws_api_gateway_integration.events_id_mock,
    aws_api_gateway_method_response.events_id_options
  ]
}


# === API Gateway Deployment and Stage ===
resource "aws_api_gateway_deployment" "main" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  depends_on = [
    aws_api_gateway_integration.users_post,
    aws_api_gateway_integration.user_by_id_get,
    aws_api_gateway_integration.users_options_mock
    # Add other integrations and options as needed
  ]
}

resource "aws_api_gateway_stage" "main" {
  deployment_id = aws_api_gateway_deployment.main.id
  rest_api_id = aws_api_gateway_rest_api.main.id
  stage_name    = "dev"
}

# -------------------- Secrets Creation --------------------------------------

module "rds_db_secret" {
  source        = "../../modules/secrets"
  secret_name   = "acc/dev/rds_postgres_db"
  description   = "RDS PostgresDB connection credentials for ACC ${var.env}"
  secret_string = jsonencode({
    username = "${var.db_username}"
    password = "${var.db_password}"
    host     = "acc-life-dev.cnnvh0riluvk.us-west-2.rds.amazonaws.com"
    port     = "5432"
    database = "acc_life_dev"
  })
  project   = "ACC"
  env       = "var.env"

}

