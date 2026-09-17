resource "google_service_account" "api_runtime" {
  account_id   = var.sa_names.api_runtime
  display_name = "Cloud Run runtime (keydown-api)"
}

resource "google_service_account" "deployer" {
  account_id   = var.sa_names.deployer
  display_name = "Deploy keydown-api (build + push + gcloud run deploy)"
}

resource "google_service_account" "terraform" {
  account_id   = var.sa_names.terraform
  display_name = "Terraform CI (apply from GitHub Actions, main only)"
}

# Fourth SA on purpose: WIF attribute bindings are exact-match, so "PR refs
# only" cannot be expressed — real `terraform plan` on PRs therefore runs as
# a separate read-only identity instead of widening the powerful terraform
# SA beyond main.
resource "google_service_account" "tf_planner" {
  account_id   = var.sa_names.tf_planner
  display_name = "Terraform plan on PRs (read-only)"
}
