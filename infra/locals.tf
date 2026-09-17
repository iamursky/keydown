locals {
  project = var.project_id

  sa_email = {
    for key, name in var.sa_names :
    key => "${name}@${var.project_id}.iam.gserviceaccount.com"
  }

  firebase_bucket = "${var.project_id}.firebasestorage.app"

  # Secret Manager containers mounted into Cloud Run. Values are seeded
  # out-of-band (gcloud secrets versions add).
  secret_ids = [
    "OAUTH_STATE_SECRET",
    "GOOGLE_OAUTH_CLIENT_SECRET",
    "GITHUB_OAUTH_CLIENT_SECRET",
    "RESEND_API_KEY",
  ]

  # Non-secret env for the keydown-api Cloud Run service.
  plain_env = {
    NODE_ENV   = "production"
    APP_ORIGIN = var.app_origin

    # Cloud Run does NOT inject GOOGLE_CLOUD_PROJECT (only PORT/K_*);
    # firebase-admin's ADC path reads it explicitly.
    GOOGLE_CLOUD_PROJECT = var.project_id
    STORAGE_BUCKET       = local.firebase_bucket

    FIREBASE_WEB_API_KEY = google_apikeys_key.identity_toolkit.key_string

    GOOGLE_OAUTH_CLIENT_ID = var.google_oauth_client_id
    GITHUB_OAUTH_CLIENT_ID = var.github_oauth_client_id
  }

  deployer_roles = [
    "roles/run.admin",
    "roles/serviceusage.serviceUsageConsumer",
  ]

  terraform_roles = [
    "roles/serviceusage.serviceUsageAdmin",
    # serviceusage.services.use on the billing project — required for the
    # provider's user_project_override (apikeys refresh) under the CI SA.
    "roles/serviceusage.serviceUsageConsumer",
    "roles/iam.serviceAccountAdmin",
    "roles/resourcemanager.projectIamAdmin",
    "roles/secretmanager.admin",
    "roles/run.admin",
    "roles/iam.serviceAccountUser",
    "roles/iam.workloadIdentityPoolAdmin",
    "roles/artifactregistry.admin",
    "roles/serviceusage.apiKeysAdmin",
  ]
}
