variable "project_id" {
  description = "GCP / Firebase project id."
  type        = string
  default     = "keydownio"
}

variable "region" {
  description = "Region for Cloud Run and Artifact Registry."
  type        = string
  default     = "us-central1"
}

variable "app_origin" {
  description = "Public origin of the Next.js app (OAuth redirects, e-mail links)."
  type        = string
  default     = "https://keydown.io"
}

variable "github_repo" {
  description = "GitHub repository allowed to authenticate via WIF."
  type        = string
  default     = "keydownio/keydown"
}

variable "sa_names" {
  description = "Service-account ids — override only when adopting pre-existing SAs."
  type = object({
    api_runtime = string
    deployer    = string
    terraform   = string
    tf_planner  = string
  })
  default = {
    api_runtime = "api-runtime"
    deployer    = "deployer"
    terraform   = "terraform"
    tf_planner  = "tf-planner"
  }
}

variable "container_image" {
  description = "First-apply placeholder image; CI owns rollouts afterwards (ignore_changes)."
  type        = string
  default     = "us-docker.pkg.dev/cloudrun/container/hello"
}

# OAuth client ids are public identifiers (not secrets) — defaulted here so
# CI (which passes no tfvars) has them; the matching client SECRETS live in
# Secret Manager.
variable "google_oauth_client_id" {
  description = "Google OAuth web client id (public identifier)."
  type        = string
  default     = "294686342795-2oqjkuej2lpa0pu5asddqlg2c73smc04.apps.googleusercontent.com"
}

variable "github_oauth_client_id" {
  description = "GitHub OAuth App client id (public identifier)."
  type        = string
  default     = "Ov23liU78B97mv6H6Zkv"
}

variable "error_alert_email" {
  description = "Recipient of production error alerts (ERROR_ALERT_EMAIL). Kept out of the repo: TF_VAR_error_alert_email from the ERROR_ALERT_EMAIL Actions secret in CI. Empty disables alert e-mails."
  type        = string
  default     = ""
  sensitive   = true
}
