locals {
  table_name = "tf-locks-acc-api-${var.aws_region}-${var.env}"
}

# Placeholder: crea un role de ejemplo (no productivo)
resource "aws_iam_role" "lambda_exec_role" {
  name               = "role-${var.project}-${var.aws_region}-${var.env}"
  assume_role_policy = data.aws_iam_policy_document.assume.json
}

data "aws_iam_policy_document" "assume" {
  statement {
    sid     = "EC2AssumeRole"
    effect  = "Allow"
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["ec2.amazonaws.com"]
    }
  }
}

data "aws_iam_policy_document" "sns_publish" {
  statement {
    effect = "Allow"
    actions = ["sns:Publish"]
    resources = [var.sns_topic_arn]
  }
}

resource "aws_iam_policy" "sns_publish" {
  name   = "policy-${var.project}-${var.env}-sns-publish"
  policy = data.aws_iam_policy_document.sns_publish.json
}

resource "aws_iam_role_policy_attachment" "sns_publish_attach" {
  role       = aws_iam_role.lambda_exec_role.name
  policy_arn = aws_iam_policy.sns_publish.arn
}
