#provider
profile = "default"
region  = "us-east-1"

#tags  
project        = "pss"
enviroment     = "dev"
business       = "gamaleasing"
business_short = "gama"

#aws account
account_num = "333738339203"

#s3
bucket_name = "profile-images"


##cluster y db variables
engine_db                       = "aurora-postgresql"
engine_version                  = "15.3"
username                        = "root"
password                        = ""
aurora_enable_http_endpoint     = "false"
aurora_enable_delete_protection = "true"
aurora_pause_time               = "3600"
db_subnet_group_name            = "gama__aurora_subnet_group__dev"
instance_class                  = "db.t4g.medium"
availability_zone               = ["us-east-1a", ]
count_instance                  = 1

#vpc and subnets
vpc_id = "vpc-0b9296a3f1126e0a2"
sg1 = "sg-07298882f5897760b"