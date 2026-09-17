resource "google_cloud_run_service" "api" {
  name     = "keydown-api"
  location = var.region

  metadata {
    annotations = {
      "run.googleapis.com/ingress" = "all"
    }
  }

  template {
    metadata {
      annotations = {
        "autoscaling.knative.dev/maxScale"     = "5"
        "run.googleapis.com/startup-cpu-boost" = "true"
      }
    }

    spec {
      service_account_name  = google_service_account.api_runtime.email
      container_concurrency = 80
      timeout_seconds       = 300

      containers {
        image = var.container_image

        ports {
          name           = "http1"
          container_port = 8080
        }

        resources {
          limits = {
            cpu    = "1"
            memory = "512Mi"
          }
        }

        dynamic "env" {
          for_each = local.plain_env

          content {
            name  = env.key
            value = env.value
          }
        }

        # Separate from plain_env: the value is sensitive, so it stays out of
        # the public plan/apply logs.
        env {
          name  = "ERROR_ALERT_EMAIL"
          value = var.error_alert_email
        }

        dynamic "env" {
          for_each = toset(local.secret_ids)

          content {
            name = env.value

            value_from {
              secret_key_ref {
                name = google_secret_manager_secret.this[env.value].secret_id
                key  = "latest"
              }
            }
          }
        }
      }
    }
  }

  traffic {
    percent         = 100
    latest_revision = true
  }

  # Terraform owns the service SHAPE; CI owns image rollouts
  # (gcloud run deploy). Ignore what the deploy pipeline mutates.
  lifecycle {
    ignore_changes = [
      template[0].spec[0].containers[0].image,
      template[0].metadata[0].annotations["run.googleapis.com/client-name"],
      template[0].metadata[0].annotations["run.googleapis.com/client-version"],
      metadata[0].annotations["run.googleapis.com/client-name"],
      metadata[0].annotations["run.googleapis.com/client-version"],
    ]
  }

  # Secrets must be readable before the first revision starts.
  depends_on = [
    google_secret_manager_secret_iam_member.runtime_accessor,
    google_project_service.this["run.googleapis.com"],
  ]
}

# Public API: App Hosting rewrite target, OAuth callbacks.
resource "google_cloud_run_service_iam_member" "noauth" {
  service  = google_cloud_run_service.api.name
  location = var.region
  role     = "roles/run.invoker"
  member   = "allUsers"
}

# No custom API domain: the browser reaches the API only through the
# App Hosting rewrite (keydown.io/api/*). api.keydown.io was retired.
