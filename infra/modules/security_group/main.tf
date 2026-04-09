resource "aws_security_group" "custom" {
	name        = var.name != null ? var.name : "sg-${var.project}-${var.env}"
	description = var.security_group_description != null ? var.security_group_description : "Managed by Terraform module for ${var.project}"
	vpc_id      = var.vpc_id
	tags = merge({
		Project = var.project
		Env     = var.env
	}, var.tags != null ? var.tags : {})

	dynamic "ingress" {
		for_each = var.ingress_rules
		content {
			from_port       = ingress.value.from_port
			to_port         = ingress.value.to_port
			protocol        = ingress.value.protocol
			cidr_blocks     = lookup(ingress.value, "cidr_blocks", [])
			security_groups = lookup(ingress.value, "security_groups", [])
			description     = lookup(ingress.value, "description", null)
		}
	}

	dynamic "egress" {
		for_each = var.egress_rules
		content {
			from_port       = egress.value.from_port
			to_port         = egress.value.to_port
			protocol        = egress.value.protocol
			cidr_blocks     = lookup(egress.value, "cidr_blocks", [])
			security_groups = lookup(egress.value, "security_groups", [])
			description     = lookup(egress.value, "description", null)
		}
	}
}
