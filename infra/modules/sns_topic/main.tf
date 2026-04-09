
# -----------------------------
# KMS key para encriptar SNS (opcional pero recomendado)
# -----------------------------
resource "aws_kms_key" "sns" {
  description             = "KMS CMK for SNS topics - ${var.project}-${var.env}"
  enable_key_rotation     = true
}

resource "aws_kms_alias" "sns" {
  name          = "alias/${var.project}-${var.env}-sns"
  target_key_id = aws_kms_key.sns.key_id
}

# -----------------------------
# SNS Topic
# -----------------------------
resource "aws_sns_topic" "notifications" {
  name              = "${var.project}-${var.env}-notifications"

  tags = {
    Project     = var.project
    Environment = var.env
    ManagedBy   = "Terraform"
  }
}

# -----------------------------
# Política del Topic (solo ejemplo):
# - Permite a tu cuenta publicar y suscribirse.
# - Agrega principals adicionales (roles/apps) según necesites.
# -----------------------------
data "aws_caller_identity" "current" {}

data "aws_iam_policy_document" "sns_policy" {
  statement {
    sid     = "AllowOwnerAccountPublishAndSubscribe"
    effect  = "Allow"
    actions = ["sns:Publish", "sns:Subscribe", "sns:ListSubscriptionsByTopic", "sns:GetTopicAttributes"]
    principals {
      type        = "AWS"
      identifiers = ["arn:aws:iam::${data.aws_caller_identity.current.account_id}:root"]
    }
    resources = [aws_sns_topic.notifications.arn]
  }
}

resource "aws_sns_topic_policy" "this" {
  arn    = aws_sns_topic.notifications.arn
  policy = data.aws_iam_policy_document.sns_policy.json
}

