provider "google" {
  project = var.project_id
  region  = var.region

  # The API Keys API bills quota to a user project, not the caller's
  # default — route it to this project (required for google_apikeys_key
  # under both user ADC and the CI service account).
  billing_project       = var.project_id
  user_project_override = true
}

data "google_project" "this" {
  project_id = var.project_id
}
