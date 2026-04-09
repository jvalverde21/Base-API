# ----------------- Secrets Manager get policy -------------------------
data "aws_iam_policy_document" "secretsmanager_get" {
  statement {
    effect = "Allow"
    actions = [
      "secretsmanager:GetSecretValue",
      "secretsmanager:DescribeSecret"
    ]
    resources = ["*"] 
  }
}

resource "aws_iam_policy" "secretsmanager_get" {
  name   = "policy-${var.name}-secretsmanager-get"
  policy = data.aws_iam_policy_document.secretsmanager_get.json
}

resource "aws_iam_role_policy_attachment" "secretsmanager_get_attach" {
  role       = aws_iam_role.lambda.name
  policy_arn = aws_iam_policy.secretsmanager_get.arn
}
locals {
  fn_name  = "fn-${var.name}"
  log_name = "/${var.project}/${var.env}/${var.name}"
}

# Role básico de ejecución lambda + logs + (si aplica) ENI en VPC
data "aws_iam_policy_document" "assume_lambda" {
  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "lambda" {
  name               = "role-${var.name}"
  assume_role_policy = data.aws_iam_policy_document.assume_lambda.json
}


# Política básica de logs
data "aws_iam_policy_document" "basic" {
  statement {
    sid     = "Logs"
    effect  = "Allow"
    actions = [
      "logs:CreateLogGroup", "logs:CreateLogStream", "logs:PutLogEvents"
    ]
    resources = ["*"]
  }

  # Tracing (opcional)
  dynamic "statement" {
    for_each = var.enable_xray ? [1] : []
    content {
      sid     = "XRay"
      effect  = "Allow"
      actions = [
        "xray:PutTraceSegments",
        "xray:PutTelemetryRecords",
        "xray:GetSamplingRules",
        "xray:GetSamplingTargets",
        "xray:GetSamplingStatisticsSummaries"
      ]
      resources = ["*"]
    }
  }

  # ENI en VPC si aplica
  dynamic "statement" {
    for_each = length(var.vpc_subnet_ids) > 0 ? [1] : []
    content {
      sid     = "VpcNetworking"
      effect  = "Allow"
      actions = [
        "ec2:CreateNetworkInterface",
        "ec2:DescribeNetworkInterfaces",
        "ec2:DeleteNetworkInterface"
      ]
      resources = ["*"]
    }
  }
}

resource "aws_iam_policy" "basic" {
  name   = "policy-${var.name}-basic"
  policy = data.aws_iam_policy_document.basic.json
}

resource "aws_iam_role_policy_attachment" "basic_attach" {
  role       = aws_iam_role.lambda.name
  policy_arn = aws_iam_policy.basic.arn
}

data "aws_iam_policy_document" "media_s3" {
  count = var.media_bucket_name != null ? 1 : 0

  statement {
    effect = "Allow"
    actions = [
      "s3:GetObject",
      "s3:PutObject"
    ]
    resources = [
      "arn:aws:s3:::${var.media_bucket_name}/${var.media_bucket_key_prefix}"
    ]
  }
}

resource "aws_iam_policy" "media_s3" {
  count  = var.media_bucket_name != null ? 1 : 0
  name   = "policy-${var.name}-media-s3"
  policy = data.aws_iam_policy_document.media_s3[0].json
}

resource "aws_iam_role_policy_attachment" "media_s3_attach" {
  count      = var.media_bucket_name != null ? 1 : 0
  role       = aws_iam_role.lambda.name
  policy_arn = aws_iam_policy.media_s3[0].arn
}

# Extra policy si se pasa JSON (para ampliar privilegios mínimos)
resource "aws_iam_policy" "extra" {
  count  = var.extra_policy_json != null ? 1 : 0
  name   = "policy-${var.project}-${var.name}-${var.env}-extra"
  policy = var.extra_policy_json
}
resource "aws_iam_role_policy_attachment" "extra_attach" {
  count     = var.extra_policy_json != null ? 1 : 0
  role      = aws_iam_role.lambda.name
  policy_arn= aws_iam_policy.extra[0].arn
}

# ----------------- SNS publish policy -------------------------
data "aws_iam_policy_document" "sns_publish" {
  statement {
    effect = "Allow"
    actions = ["sns:Publish"]
    resources = ["*"] 
  }
}

resource "aws_iam_policy" "sns_publish" {
  name   = "policy-${var.name}-sns-publish"
  policy = data.aws_iam_policy_document.sns_publish.json
}

resource "aws_iam_role_policy_attachment" "sns_publish_attach" {
  role       = aws_iam_role.lambda.name
  policy_arn = aws_iam_policy.sns_publish.arn
}

# Log group gestionado
resource "aws_cloudwatch_log_group" "lg" {
  name              = local.log_name
  retention_in_days = var.log_retention_days
}

# DLQ opcional (event source config)
resource "aws_lambda_function_event_invoke_config" "dlq" {
  count                 = var.dlq_sqs_arn != null ? 1 : 0
  function_name         = aws_lambda_function.fn.function_name
  maximum_retry_attempts= 2
  destination_config {
    on_failure { destination = var.dlq_sqs_arn }
  }
}

# Código
resource "aws_lambda_function" "fn" {
  function_name = local.fn_name
  role          = aws_iam_role.lambda.arn
  runtime       = var.runtime
  handler       = var.handler
  architectures = [var.architecture]
  memory_size   = var.memory_mb
  timeout       = var.timeout_secs
  publish       = var.provisioned_concurrency != null ? true : false

  dynamic "vpc_config" {
    for_each = length(var.vpc_subnet_ids) > 0 ? [1] : []
    content {
      subnet_ids         = var.vpc_subnet_ids
      security_group_ids = var.security_group_ids
    }
  }

  dynamic "tracing_config" {
    for_each = var.enable_xray ? [1] : []
    content {
      mode = "Active"
    }
  }

  environment {
    variables = var.environment
  }

  tags = var.tags

  filename         = null
  source_code_hash = null 
  s3_bucket        = "acc-api-s3-${var.aws_region}-${var.env}"
  s3_key           = "deployments/${var.lambda_zip_name}"
}

# Alias y provisioned concurrency (opcional)
resource "aws_lambda_alias" "live" {
  count            = var.provisioned_concurrency != null ? 1 : 0
  name             = "live"
  function_name    = aws_lambda_function.fn.function_name
  function_version = aws_lambda_function.fn.version
}

resource "aws_lambda_provisioned_concurrency_config" "pc" {
  count                     = var.provisioned_concurrency != null ? 1 : 0
  function_name             = aws_lambda_function.fn.function_name
  qualifier                 = aws_lambda_alias.live[0].name
  provisioned_concurrent_executions = var.provisioned_concurrency
}
