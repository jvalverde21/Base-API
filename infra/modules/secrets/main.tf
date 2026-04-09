
# Secret creation (if secret_name and secret_string are provided)
resource "aws_secretsmanager_secret" "this" {
  count       = var.secret_name != null && var.secret_string != null ? 1 : 0
  name        = var.secret_name
  description = var.description
}

resource "aws_secretsmanager_secret_version" "this" {
  count      = var.secret_name != null && var.secret_string != null ? 1 : 0
  secret_id  = aws_secretsmanager_secret.this[0].id
  secret_string = var.secret_string
}

