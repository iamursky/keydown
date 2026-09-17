# disable_on_destroy = false: enabling is idempotent, so pre-enabled /
# auto-enabled APIs need no imports and a destroy never turns anything off.
resource "google_project_service" "this" {
  for_each = toset([
    "run.googleapis.com",
    "artifactregistry.googleapis.com",
    "secretmanager.googleapis.com",
    "iam.googleapis.com",
    "iamcredentials.googleapis.com", # WIF + signBlob for createCustomToken under ADC
    "sts.googleapis.com",            # WIF token exchange
    "firestore.googleapis.com",
    "firebasestorage.googleapis.com",
    "identitytoolkit.googleapis.com",
    "apikeys.googleapis.com",
    "firebaseapphosting.googleapis.com", # frontend backend "web" (managed via console)
    "cloudbuild.googleapis.com",         # App Hosting builds
  ])

  service            = each.value
  disable_on_destroy = false
}
