output "service_account_emails" {
  description = "All managed service accounts."
  value       = { for key, email in local.sa_email : key => email }
}

output "wif_provider" {
  description = "Full WIF provider name for google-github-actions/auth."
  value       = google_iam_workload_identity_pool_provider.github.name
}

output "cloud_run_url" {
  description = "Direct Cloud Run URL (API_INTERNAL_URL rewrite target)."
  value       = google_cloud_run_service.api.status[0].url
}

output "artifact_repo_url" {
  description = "Docker repo for keydown-api images."
  value       = "${var.region}-docker.pkg.dev/${var.project_id}/${google_artifact_registry_repository.keydown.repository_id}"
}

output "firebase_web_api_key" {
  description = "Identity Toolkit server key (also useful for local .env)."
  value       = google_apikeys_key.identity_toolkit.key_string
  sensitive   = true
}
