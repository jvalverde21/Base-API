locals {
  # Subj permitidos para GitHub OIDC:
  #  - ejecuciones en una rama específica (ref:refs/heads/<branch>)
  #  - y (opcional) ejecuciones de PR (sub='...:pull_request')
  subject_ref = "repo:${var.repo_owner}/${var.repo_name}:ref:refs/heads/${var.allowed_branch}"
  subject_pr  = "repo:${var.repo_owner}/${var.repo_name}:pull_request"
}

data "aws_iam_policy_document" "assume_role" {
  statement {
    sid     = "GitHubActionsAssumeRole"
    effect  = "Allow"
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [var.oidc_provider_arn]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringLike"
      variable = "token.actions.githubusercontent.com:sub"
      values   = var.allow_pull_request_subject ? [
        local.subject_ref,
        local.subject_pr
      ] : [
        local.subject_ref
      ]
    }
  }
}

resource "aws_iam_role" "this" {
  name               = "github-oidc-terraform-${var.project}-${var.env}"
  assume_role_policy = data.aws_iam_policy_document.assume_role.json
  description        = "Role asumido por GitHub Actions (OIDC) para Terraform ${var.project}-${var.env}"
  max_session_duration = 3600
  tags = {
    Project = var.project
    Env     = var.env
  }
}

resource "aws_iam_role_policy_attachment" "managed" {
  role       = aws_iam_role.this.name
  policy_arn = var.policy_arn
}
