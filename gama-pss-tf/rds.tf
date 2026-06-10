# data "external" "rds" {
#   program = ["cat", "../../../../llaves/${var.business_short}/data/rds-${var.project}-${var.enviroment}.json"]
# }

# resource "aws_rds_cluster" "cluster_gama_pss" {

#   cluster_identifier      = "cluster-${var.enviroment}-aurora-${var.project}"
#   engine                  = var.engine_db
#   engine_version          = var.engine_version
#   db_subnet_group_name    = var.db_subnet_group_name
#   availability_zones      = ["us-east-1a", "us-east-1b", "us-east-1c"]
#   master_username         = var.username
#   master_password         = data.external.rds.result.password
#   vpc_security_group_ids  = ["${aws_security_group.sg_db.id}"]
#   storage_encrypted       = "true"
#   skip_final_snapshot     = "true"
#   enable_http_endpoint    = var.aurora_enable_http_endpoint
#   deletion_protection     = var.aurora_enable_delete_protection
#   backup_retention_period = 7
#   copy_tags_to_snapshot   = true
#   # engine_mode            = var.instance_class

#   tags = {
#     Name       = "cluster-${var.enviroment}-aurora-${var.project}"
#     project    = "${var.project}"
#     enviroment = "${var.enviroment}"
#   }
# }

# resource "aws_rds_cluster_instance" "db_instance" {
#   cluster_identifier    = aws_rds_cluster.cluster_gama_pss.id
#   identifier            = "instance-${var.enviroment}-aurora-${var.project}-${count.index}"
#   instance_class        = var.instance_class
#   engine                = aws_rds_cluster.cluster_gama_pss.engine
#   engine_version        = aws_rds_cluster.cluster_gama_pss.engine_version
#   count                 = var.count_instance
#   copy_tags_to_snapshot = true
#   availability_zone     = element(var.availability_zone, count.index % length(var.availability_zone))

#   tags = {
#     Name       = "db-${var.enviroment}-aurora-${var.project}-${count.index}"
#     project    = "${var.project}"
#     enviroment = "${var.enviroment}"
#   }
# }