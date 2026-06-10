#API GW
#Create API GW
resource "aws_api_gateway_rest_api" "api_gw_pss" {
  name                         = "${var.business_short}-${var.project}-${var.enviroment}"
  disable_execute_api_endpoint = false
  endpoint_configuration {
    types = ["REGIONAL"]
    # vpc_endpoint_ids = [var.vpc_endpoint_ids]
  }
  tags = {
    MaintainedBy = "devops"
    project      = "${var.project}"
    business     = "${var.business}"
    enviroment   = "${var.enviroment}"
  }
}

# # API KEY
# resource "aws_api_gateway_api_key" "apikey_seguimiento_vehiculos" {
#   name = "${var.organizacion}_${var.codigo-proyecto}"
#   tags = {
#     MaintainedBy    = "terraform"
#     codigo-proyecto = "${var.codigo-proyecto}"
#     organizacion    = "${var.organizacion}"
#     CreatedBy       = "${var.createdBy}"
#     centro-costos   = "${var.centro-costos}"
#   }
# }

# resource "aws_api_gateway_usage_plan" "apikey_seguimiento_vehiculos_plan" {
#   name = "${var.organizacion}_${var.codigo-proyecto}_usage_plan"

#   api_stages {
#     api_id = aws_api_gateway_rest_api.api_gw_seguimiento_vehiculos.id
#     stage  = var.ambiente
#   }
#   tags = {
#     MaintainedBy    = "terraform"
#     codigo-proyecto = "${var.codigo-proyecto}"
#     CreatedBy       = "${var.createdBy}"
#     centro-costos   = "${var.centro-costos}"
#   }
# }

# resource "aws_api_gateway_usage_plan_key" "main" {
#   key_id        = aws_api_gateway_api_key.apikey_seguimiento_vehiculos.id
#   key_type      = "API_KEY"
#   usage_plan_id = aws_api_gateway_usage_plan.apikey_seguimiento_vehiculos_plan.id
# }