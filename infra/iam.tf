# ─── api-runtime: the ADC set for firebase-admin ────────────────────────────
# Firestore reads/writes + BulkWriter recursiveDelete.
resource "google_project_iam_member" "runtime_firestore" {
  project = local.project
  role    = "roles/datastore.user"
  member  = "serviceAccount:${google_service_account.api_runtime.email}"
}

# Auth admin ops: create/update/delete users, createSessionCookie,
# verifySessionCookie(checkRevoked), generateEmailVerificationLink.
resource "google_project_iam_member" "runtime_auth_admin" {
  project = local.project
  role    = "roles/firebaseauth.admin"
  member  = "serviceAccount:${google_service_account.api_runtime.email}"
}

# createCustomToken under ADC signs via iamcredentials.signBlob AS ITSELF —
# self-binding on the SA resource, not a project-wide grant.
resource "google_service_account_iam_member" "runtime_self_token_creator" {
  service_account_id = google_service_account.api_runtime.name
  role               = "roles/iam.serviceAccountTokenCreator"
  member             = "serviceAccount:${google_service_account.api_runtime.email}"
}

# Avatars live in the default Firebase bucket — bucket-scoped, not project.
resource "google_storage_bucket_iam_member" "runtime_storage" {
  bucket = local.firebase_bucket
  role   = "roles/storage.objectAdmin"
  member = "serviceAccount:${google_service_account.api_runtime.email}"
}

resource "google_secret_manager_secret_iam_member" "runtime_accessor" {
  for_each = google_secret_manager_secret.this

  secret_id = each.value.id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.api_runtime.email}"
}

# ─── deployer (CI: build image + gcloud run deploy) ─────────────────────────
resource "google_project_iam_member" "deployer" {
  for_each = toset(local.deployer_roles)

  project = local.project
  role    = each.value
  member  = "serviceAccount:${google_service_account.deployer.email}"
}

resource "google_artifact_registry_repository_iam_member" "deployer_writer" {
  repository = google_artifact_registry_repository.keydown.name
  location   = var.region
  role       = "roles/artifactregistry.writer"
  member     = "serviceAccount:${google_service_account.deployer.email}"
}

# actAs the runtime SA during `gcloud run deploy` — scoped to that SA only.
resource "google_service_account_iam_member" "deployer_act_as_runtime" {
  service_account_id = google_service_account.api_runtime.name
  role               = "roles/iam.serviceAccountUser"
  member             = "serviceAccount:${google_service_account.deployer.email}"
}

# ─── terraform (CI apply, main only) ────────────────────────────────────────
resource "google_project_iam_member" "terraform" {
  for_each = toset(local.terraform_roles)

  project = local.project
  role    = each.value
  member  = "serviceAccount:${google_service_account.terraform.email}"
}

# Manages the runtime bucket binding above — bucket-scoped storage.admin.
resource "google_storage_bucket_iam_member" "terraform_firebase_bucket" {
  bucket = local.firebase_bucket
  role   = "roles/storage.admin"
  member = "serviceAccount:${google_service_account.terraform.email}"
}

# NOTE: the terraform SA's objectAdmin on gs://keydownio-tfstate is granted
# out-of-band (see README) — managing access to the bucket that stores this
# very state from within this state is self-referential.

# ─── tf-planner (CI plan on PRs, read-only) ─────────────────────────────────
# viewer alone can't refresh everything: WIF pools/providers need
# workloadIdentityPoolViewer, bucket IAM bindings need
# storage.buckets.getIamPolicy (securityReviewer), and the bucket calls are
# billed to the project, which needs serviceusage.services.use
# (serviceUsageConsumer). The PR plan job also runs with -lock=false —
# objectViewer on the state bucket can't create lock files, and a read-only
# plan doesn't need to.
resource "google_project_iam_member" "tf_planner" {
  for_each = toset([
    "roles/viewer",
    "roles/iam.workloadIdentityPoolViewer",
    "roles/iam.securityReviewer",
    "roles/serviceusage.serviceUsageConsumer",
  ])

  project = local.project
  role    = each.value
  member  = "serviceAccount:${google_service_account.tf_planner.email}"
}
