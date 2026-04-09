data "aws_availability_zones" "available" {}

locals {
  azs = slice(data.aws_availability_zones.available.names, 0, var.az_count)
}

resource "aws_vpc" "this" {
  cidr_block           = var.cidr_block
  enable_dns_hostnames = true
  enable_dns_support   = true
  tags = { Name = "vpc-${var.project}-${var.env}" }
}

resource "aws_subnet" "public" {
  for_each          = toset(local.azs)
  vpc_id            = aws_vpc.this.id
  cidr_block        = cidrsubnet(var.cidr_block, 4, index(local.azs, each.value))
  availability_zone = each.value
  map_public_ip_on_launch = true
  tags = { Name = "subnet-${var.project}-${var.env}-${each.value}" }
}
