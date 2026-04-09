# Placeholder: crea un CloudWatch Log Group base
resource "aws_cloudwatch_log_group" "base" {
  name              = "/sapiens/${var.env}/base"
  retention_in_days = 30
}
