##provider
variable "region" {}
variable "profile" {}
variable "account_num" {}

##tags
variable "business" {}
variable "business_short" {}
variable "enviroment" {}
variable "project" {}

#s3
variable "bucket_name" {}

##db variables
variable "engine_db" {}
variable "engine_version" {}
variable "instance_class" {}
variable "username" {}
variable "password" {}
variable "aurora_enable_http_endpoint" {}
variable "aurora_enable_delete_protection" {}
variable "aurora_pause_time" {}
variable "db_subnet_group_name" {}
variable "count_instance" {}
variable "availability_zone" {}

##networking
variable "vpc_id" {}
variable "sg1" {}
variable "sg2" {}