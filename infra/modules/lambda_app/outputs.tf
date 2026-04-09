output "function_name"  { value = aws_lambda_function.fn.function_name }
output "function_arn"   { value = aws_lambda_function.fn.arn }
output "role_name"      { value = aws_iam_role.lambda.name }
output "log_group_name" { value = aws_cloudwatch_log_group.lg.name }
output "alias_name"     { value = try(aws_lambda_alias.live[0].name, null) }
