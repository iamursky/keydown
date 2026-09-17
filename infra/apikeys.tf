# Server-side key for Identity Toolkit REST calls (password sign-in/up,
# signInWithIdp, signInWithCustomToken). TF-managed and restricted to one
# API — the Firebase auto-created browser key stays untouched.
resource "google_apikeys_key" "identity_toolkit" {
  name         = "identity-toolkit-server"
  display_name = "Identity Toolkit (keydown-api server)"

  restrictions {
    api_targets {
      service = "identitytoolkit.googleapis.com"
    }
  }

  depends_on = [google_project_service.this["apikeys.googleapis.com"]]
}
