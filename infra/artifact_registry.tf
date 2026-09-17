resource "google_artifact_registry_repository" "keydown" {
  repository_id = "keydown"
  format        = "DOCKER"
  location      = var.region
  description   = "keydown-api container images"

  cleanup_policy_dry_run = false

  cleanup_policies {
    id     = "keep-recent"
    action = "KEEP"

    most_recent_versions {
      keep_count = 10
    }
  }

  cleanup_policies {
    id     = "delete-stale"
    action = "DELETE"

    condition {
      older_than = "2592000s" # 30 days
    }
  }

  depends_on = [google_project_service.this["artifactregistry.googleapis.com"]]
}
