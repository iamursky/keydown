# Containers only — values are seeded out-of-band:
#   printf '%s' "$VALUE" | gcloud secrets versions add <ID> --data-file=- --project=keydownio
resource "google_secret_manager_secret" "this" {
  for_each = toset(local.secret_ids)

  secret_id = each.value

  replication {
    auto {}
  }

  lifecycle {
    prevent_destroy = true
  }

  depends_on = [google_project_service.this["secretmanager.googleapis.com"]]
}
