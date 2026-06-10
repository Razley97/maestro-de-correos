# #################### Security Group for database ####################
# resource "aws_security_group" "sg_db" {
#   name   = "sgrp-${var.enviroment}-db-${var.project}"
#   vpc_id = var.vpc_id

#   ingress {

#     cidr_blocks      = []
#     description      = "Cluster access"
#     from_port        = 0
#     ipv6_cidr_blocks = []
#     prefix_list_ids  = []
#     protocol         = "-1"
#     security_groups = [
#       var.sg1,]
#     self             = false
#     to_port          = 0
#   }

#     ingress {

#     cidr_blocks      = []
#     description      = "Acceso DEV BORRAR"
#     from_port        = 5432
#     ipv6_cidr_blocks = []
#     prefix_list_ids  = []
#     protocol         = "tcp"
#     security_groups = [
#       var.sg2,]
#     self             = false
#     to_port          = 5432
#   }

#     ingress {

#     cidr_blocks      = ["10.212.134.0/24"]
#     description      = "VPN cliente"
#     from_port        = 5432
#     ipv6_cidr_blocks = []
#     prefix_list_ids  = []
#     protocol         = "tcp"
#     security_groups = []
#     self             = false
#     to_port          = 5432
#   }

#   ingress {
#     cidr_blocks      = []
#     description      = "Allow node to communicate with each other"
#     from_port        = 0
#     ipv6_cidr_blocks = []
#     prefix_list_ids  = []
#     protocol         = "-1"
#     security_groups  = []
#     self             = true
#     to_port          = 0
#   }

#   tags = {
#     Name       = "sgrp-${var.enviroment}-db-${var.project}"
#     project    = "${var.project}"
#     enviroment = "${var.enviroment}"
#   }

# }
# # resource "aws_security_group_rule" "sg_db-self" {
# #   description              = "Allow node to communicate with each other"
# #   from_port                = 0
# #   protocol                 = "-1"
# #   security_group_id        = aws_security_group.sg_db.id
# #   source_security_group_id = aws_security_group.sg_db.id
# #   to_port                  = 0
# #   type                     = "ingress"
# # }