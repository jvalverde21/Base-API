locals {
  topic_name = "alerts-${var.project}-${var.env}"
}

# SNS Topic opcional
resource "aws_sns_topic" "alerts" {
  count = var.sns_topic_arn == null ? 1 : 0
  name  = local.topic_name
}

# Subscripciones email
resource "aws_sns_topic_subscription" "emails" {
  for_each = var.sns_topic_arn == null ? toset(var.alert_emails) : {}
  topic_arn = aws_sns_topic.alerts[0].arn
  protocol  = "email"
  endpoint  = each.value
}

# ARN efectivo
locals {
  alerts_topic_arn = var.sns_topic_arn != null ? var.sns_topic_arn : try(aws_sns_topic.alerts[0].arn, null)
}

# --- Lambda Errors (> threshold en 5 min) ---
resource "aws_cloudwatch_metric_alarm" "lambda_errors" {
  for_each = toset(var.lambda_function_names)

  alarm_name          = "ALARM-${var.project}-${var.env}-lambda-errors-${each.key}"
  comparison_operator = "GreaterThanOrEqualToThreshold"
  evaluation_periods  = 1
  threshold           = var.lambda_errors_threshold
  treat_missing_data  = "notBreaching"
  datapoints_to_alarm = 1
  period              = 300
  statistic           = "Sum"
  namespace           = "AWS/Lambda"
  metric_name         = "Errors"

  dimensions = {
    FunctionName = each.key
  }

  alarm_description = "Errores en Lambda ${each.key} >= ${var.lambda_errors_threshold} (5m)"
  alarm_actions     = local.alerts_topic_arn != null ? [local.alerts_topic_arn] : null
  ok_actions        = local.alerts_topic_arn != null ? [local.alerts_topic_arn] : null
}

# --- ALB ELB 5XX ---
resource "aws_cloudwatch_metric_alarm" "alb_5xx" {
  for_each = toset(var.alb_names)

  alarm_name          = "ALARM-${var.project}-${var.env}-alb-5xx-${each.key}"
  comparison_operator = "GreaterThanOrEqualToThreshold"
  evaluation_periods  = 1
  threshold           = var.alb_5xx_threshold
  treat_missing_data  = "notBreaching"
  datapoints_to_alarm = 1
  period              = 300
  statistic           = "Sum"
  namespace           = "AWS/ApplicationELB"
  metric_name         = "HTTPCode_ELB_5XX_Count"

  dimensions = {
    LoadBalancer = each.key
  }

  alarm_description = "5XX en ALB ${each.key} >= ${var.alb_5xx_threshold} (5m)"
  alarm_actions     = local.alerts_topic_arn != null ? [local.alerts_topic_arn] : null
  ok_actions        = local.alerts_topic_arn != null ? [local.alerts_topic_arn] : null
}

# --- API Gateway 5XX ---
resource "aws_cloudwatch_metric_alarm" "apigw_5xx" {
  for_each = toset(var.apigw_names)

  alarm_name          = "ALARM-${var.project}-${var.env}-apigw-5xx-${each.key}"
  comparison_operator = "GreaterThanOrEqualToThreshold"
  evaluation_periods  = 1
  threshold           = var.apigw_5xx_threshold
  treat_missing_data  = "notBreaching"
  datapoints_to_alarm = 1
  period              = 300
  statistic           = "Sum"
  namespace           = "AWS/ApiGateway"
  metric_name         = "5XXError"

  dimensions = {
    ApiName = each.key
  }

  alarm_description = "5XX en API GW ${each.key} >= ${var.apigw_5xx_threshold} (5m)"
  alarm_actions     = local.alerts_topic_arn != null ? [local.alerts_topic_arn] : null
  ok_actions        = local.alerts_topic_arn != null ? [local.alerts_topic_arn] : null
}
