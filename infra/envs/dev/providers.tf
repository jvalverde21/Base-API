provider "aws" {
  region = var.aws_region
  default_tags {
    tags = {
      Project         = var.project
      Env             = var.env
      Owner           = var.owner
      CostCenter      = var.cost_center
      Confidentiality = var.confidentiality
      DataClass       = var.data_class
    }
  }
}
