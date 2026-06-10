terraform {
  backend "s3" {
    bucket = "333738339203-terraformstate"
    key    = "pss/terraform.tfstate"
    region = "us-east-1"
  }
}