output "vpc_id" {
  description = "ID del VPC creado."
  value       = aws_vpc.this.id
}

output "vpc_cidr" {
  description = "CIDR del VPC."
  value       = aws_vpc.this.cidr_block
}

output "public_subnet_ids" {
  description = "Lista de IDs de las subnets públicas."
  value       = [for s in aws_subnet.public : s.id]
}

output "public_subnet_azs" {
  description = "AZs asociadas a las subnets públicas."
  value       = [for s in aws_subnet.public : s.availability_zone]
}
