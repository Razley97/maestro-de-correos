# # Bucket 1
# resource "aws_s3_bucket" "bucket1" {
#   bucket = "${var.enviroment}-${var.bussiness_short}-${var.bucket_name}"
#   tags = {
#     "bussiness"   = "${var.bussiness}"
#     "cost_center" = "${var.cost_center}"
#     "enviroment"  = "${var.enviroment}"
#     "project"     = "${var.project}"
#   }
# }

# resource "aws_s3_bucket_versioning" "bucket1" {
#   bucket = aws_s3_bucket.bucket1.id
#   versioning_configuration {
#     status = "Disabled"
#   }
# }

# resource "aws_s3_bucket_acl" "bucket1" {
#   bucket = aws_s3_bucket.bucket1.id
#   acl    = "private"
# }

# resource "aws_s3_bucket_public_access_block" "s3_block_landing" {
#   bucket                  = aws_s3_bucket.bucket1.id
#   block_public_acls       = true
#   block_public_policy     = true
#   ignore_public_acls      = true
#   restrict_public_buckets = true
# }

# resource "aws_s3_object" "folder1" {
#   bucket = aws_s3_bucket.bucket1.id
#   acl    = "private"
#   key    = "2020/"
#   source = "/dev/null"
# }
# resource "aws_s3_object" "folder2" {
#   bucket = aws_s3_bucket.bucket1.id
#   acl    = "private"
#   key    = "repo_archivos_a_revisar/"
#   source = "/dev/null"
# }
# resource "aws_s3_object" "folder3" {
#   bucket = aws_s3_bucket.bucket1.id
#   acl    = "private"
#   key    = "reportes/"
#   source = "/dev/null"
# }

