# Política mínima para lectura de secretos específicos.
data "aws_iam_policy_document" "secrets_read" {
  statement {
    sid    = "AllowReadSecretsManager"
    effect = "Allow"
    actions = [
      "secretsmanager:GetSecretValue",
      "secretsmanager:DescribeSecret"
    ]
    resources = length(var.secretsmanager_arns) > 0 ? var.secretsmanager_arns : ["arn:aws:secretsmanager:*:*:secret:__none__"]
  }

  statement {
    sid    = "AllowReadSSMParameters"
    effect = "Allow"
    actions = [
      "ssm:GetParameter",
      "ssm:GetParameters",
      "ssm:GetParameterHistory",
      "ssm:DescribeParameters"
    ]
    resources = length(var.ssm_parameter_arns) > 0 ? var.ssm_parameter_arns : ["arn:aws:ssm:*:*:parameter/__none__"]
  }
}

resource "aws_iam_policy" "this" {
  name        = "secrets-read-${var.role_name}"
  description = "Permite lectura de secretos/parámetros específicos para ${var.role_name}"
  policy      = data.aws_iam_policy_document.secrets_read.json
}

resource "aws_iam_role_policy_attachment" "attach" {
  role       = var.role_name
  policy_arn = aws_iam_policy.this.arn
}
