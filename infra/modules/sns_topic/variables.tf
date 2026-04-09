variable "project"       { type = string }
variable "env"   { type = string } 
variable "sms_monthly_spend_limit" { 
    type = number  
    default = 5 
}
variable "email_subscription" { 
    type = string  
    default = null 
}
variable "sms_subscription"   { 
    type = string  
    default = null 
}
