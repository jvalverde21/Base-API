variable "project" {
  description = "Slug del proyecto, ej: 'sapiens'"
  type        = string
}

variable "env" {
  description = "Entorno: dev | qa | prod"
  type        = string
}

variable "repo_owner" {
  description = "GitHub org/owner del repo (sin @), ej: 'SapiensSoftware'"
  type        = string
}

variable "repo_name" {
  description = "Nombre del repo en GitHub, ej: 'sapiens-infra-cicd'"
  type        = string
}

variable "oidc_provider_arn" {
  description = "ARN del AWS IAM OIDC provider que apunta a 'https://token.actions.githubusercontent.com'"
  type        = string
}

variable "policy_arn" {
  description = "ARN de política administrada a adjuntar al role (ej: 'arn:aws:iam::aws:policy/PowerUserAccess')"
  type        = string
  default     = "arn:aws:iam::aws:policy/PowerUserAccess"
}

variable "allow_pull_request_subject" {
  description = "Permitir 'sub=repo:owner/repo:pull_request' (necesario para ejecutar en PRs)."
  type        = bool
  default     = true
}

variable "allowed_branch" {
  description = "Rama que mapea a este entorno (dev|qa|main). Usado para permitir ref exacto."
  type        = string
}
