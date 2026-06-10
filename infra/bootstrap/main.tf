# Remote Backend Configuration
terraform {
  backend "s3" {}
  required_version = ">= 1.6.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.60"
    }
  }
}

provider "aws" {
  region = var.aws_region
}

locals {
  api_bucket_name   = "acc-api-s3-${var.aws_region}-${var.env}"
  media_bucket_name = "acc-user-media-${var.aws_region}-${var.env}"
  web_bucket_name   = "acc-web-${var.aws_region}-${var.env}"
}


resource "aws_dynamodb_table" "tf_locks" {
  name         = "tf-locks-acc-api-${var.aws_region}-${var.env}"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "LockID"

  attribute {
    name = "LockID"
    type = "S"
  }
}

resource "aws_s3_bucket" "api_code" {
  bucket = local.api_bucket_name
  tags = {
    Project = "ACC"
    Env     = var.env
    Team    = "SapiensDev"
  }
}

resource "aws_s3_bucket_versioning" "api_code_versioning" {
  bucket = aws_s3_bucket.api_code.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "api_code_sse" {
  bucket = aws_s3_bucket.api_code.id
  rule {
    bucket_key_enabled = true
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_ownership_controls" "api_code_ownership" {
  bucket = aws_s3_bucket.api_code.id
  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_s3_bucket_public_access_block" "api_code_pab" {
  bucket                  = aws_s3_bucket.api_code.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket" "media" {
  bucket = local.media_bucket_name
  tags = {
    Project = "ACC"
    Env     = var.env
    Team    = "SapiensDev"
  }
}

resource "aws_s3_bucket_versioning" "media_versioning" {
  bucket = aws_s3_bucket.media.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "media_sse" {
  bucket = aws_s3_bucket.media.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_ownership_controls" "media_ownership" {
  bucket = aws_s3_bucket.media.id
  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_s3_bucket_public_access_block" "media_pab" {
  bucket                  = aws_s3_bucket.media.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_cors_configuration" "media_cors" {
  bucket = aws_s3_bucket.media.id
  cors_rule {
    allowed_headers = ["*"]
    allowed_methods = ["GET", "PUT", "POST", "DELETE"]
    allowed_origins = ["*"]
    max_age_seconds = 3000
  }
}

# ─── Web App S3 Bucket ───────────────────────────────────────────────────────

resource "aws_s3_bucket" "web_app" {
  bucket = local.web_bucket_name
  tags = {
    Project = "ACC"
    Env     = var.env
    Team    = "SapiensDev"
  }
}

resource "aws_s3_bucket_versioning" "web_app_versioning" {
  bucket = aws_s3_bucket.web_app.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "web_app_sse" {
  bucket = aws_s3_bucket.web_app.id
  rule {
    bucket_key_enabled = true
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_ownership_controls" "web_app_ownership" {
  bucket = aws_s3_bucket.web_app.id
  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_s3_bucket_public_access_block" "web_app_pab" {
  bucket                  = aws_s3_bucket.web_app.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_policy" "web_app_policy" {
  bucket = aws_s3_bucket.web_app.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "AllowCloudFrontOAC"
        Effect = "Allow"
        Principal = {
          Service = "cloudfront.amazonaws.com"
        }
        Action   = "s3:GetObject"
        Resource = "${aws_s3_bucket.web_app.arn}/*"
        Condition = {
          StringEquals = {
            "AWS:SourceArn" = aws_cloudfront_distribution.web_app.arn
          }
        }
      }
    ]
  })
}

# ─── CloudFront Distribution ─────────────────────────────────────────────────

resource "aws_cloudfront_origin_access_control" "web_app_oac" {
  name                              = "acc-web-oac-${var.aws_region}-${var.env}"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

resource "aws_cloudfront_distribution" "web_app" {
  enabled             = true
  default_root_object = "index.html"
  comment             = "acc-web-${var.env}"

  origin {
    domain_name              = aws_s3_bucket.web_app.bucket_regional_domain_name
    origin_id                = "s3-web-origin"
    origin_access_control_id = aws_cloudfront_origin_access_control.web_app_oac.id
  }

  default_cache_behavior {
    allowed_methods        = ["GET", "HEAD", "OPTIONS"]
    cached_methods         = ["GET", "HEAD"]
    target_origin_id       = "s3-web-origin"
    viewer_protocol_policy = "redirect-to-https"
    compress               = true

    forwarded_values {
      query_string = false
      cookies {
        forward = "none"
      }
    }
  }

  # SPA fallback: 403/404 → index.html so client-side routing funciona
  custom_error_response {
    error_code         = 403
    response_code      = 200
    response_page_path = "/index.html"
  }

  custom_error_response {
    error_code         = 404
    response_code      = 200
    response_page_path = "/index.html"
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    cloudfront_default_certificate = true
  }

  tags = {
    Project = "ACC"
    Env     = var.env
    Team    = "SapiensDev"
  }
}

module "vpc"{
  source      = "../modules/vpc"
  project     = var.org
  env         = var.env
  aws_region  = var.aws_region
  cidr_block  = "10.10.0.0/16"
  az_count    = 2
}

module "security_group" {
  source = "../modules/security_group"
  vpc_id = module.vpc.vpc_id
  project = var.org
  env = var.env
  security_group_description = "SG for RDS and Lambdas."
  name = "acc-${var.aws_region}-${var.env}-sg"

  ingress_rules = [
    // Allow Lambda (example: from another SG)
    {
      from_port       = 5432
      to_port         = 5432
      protocol        = "tcp"
      security_groups = [] # Add Lambda SG IDs here if needed
      cidr_blocks     = []
      description     = "Allow PostgreSQL from Lambda"
    },
    // Allow developer access from anywhere (dev only, not recommended for prod)
    {
      from_port   = 5432
      to_port     = 5432
      protocol    = "tcp"
      cidr_blocks = ["0.0.0.0/0"]
      description = "Allow PostgreSQL from developer laptops"
    }
  ]

  egress_rules = [
    {
      from_port   = 0
      to_port     = 0
      protocol    = "-1"
      cidr_blocks = ["0.0.0.0/0"]
      description = "Allow all outbound traffic"
    }
  ]
}

resource "aws_internet_gateway" "this" {
  vpc_id = module.vpc.vpc_id
  tags = {
    Name = "igw-acc-${var.env}"
  }
}

resource "aws_route_table" "public" {
  vpc_id = module.vpc.vpc_id
  tags = {
    Name = "public-rt-acc-${var.env}"
  }
}

resource "aws_route" "public_internet_access" {
  route_table_id         = aws_route_table.public.id
  destination_cidr_block = "0.0.0.0/0"
  gateway_id             = aws_internet_gateway.this.id
}

resource "aws_route_table_association" "public" {
  for_each = toset(module.vpc.public_subnet_ids)
  subnet_id      = each.value
  route_table_id = aws_route_table.public.id
}

module "sns_topic" {
  source      = "../modules/sns_topic"
  project     = var.org
  env = var.env
} 