#provider
profile = "default"
region  = "us-east-1"

#tags  

project        = "pss"
enviroment     = "release"
business       = "gamaleasing"
business_short = "gama"

#aws account
account_num = "333738339203"

#s3
bucket_name = "images"

##cluster y db variables
engine_db                       = "aurora-postgresql"
engine_version                  = "15.3"
username                        = "root"
password                        = ""
aurora_enable_http_endpoint     = "false"
aurora_enable_delete_protection = "true"
aurora_pause_time               = "3600"
db_subnet_group_name            = "gama__aurora_subnet_group__prod"
instance_class                  = "db.t4g.medium"
availability_zone               = ["us-east-1a", "us-east-1b", "us-east-1c"]
count_instance                  = 2

#vpc and subnets
vpc_id = "vpc-0b9296a3f1126e0a2"
sg1 = "sg-058f5ddf1602a309f"
sg2 = "sg-07298882f5897760b"