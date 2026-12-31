# keydown/infra — Terraform IaC

Single flat stack for the **keydownio** GCP project. State in GCS (`gs://keydownio-tfstate`, prefix `prod`). Applied automatically by CI ([infra.yml](../.github/workflows/infra.yml)): PRs run `plan` (read-only `tf-planner` SA), pushes to `main` run `apply` (`terraform` SA, WIF-bound to main only). Locally run `terraform plan` for verification before merging.

## What's described

| File                   | Resources                                                             |
| ---------------------- | --------------------------------------------------------------------- |
| `apis.tf`              | 12 `google_project_service` (disable_on_destroy=false)                |
| `service_accounts.tf`  | `api-runtime`, `deployer`, `terraform`, `tf-planner`                  |
| `iam.tf`               | the ADC role set for api-runtime, deployer/terraform/planner grants   |
| `secrets.tf`           | 4 Secret Manager containers (`prevent_destroy`)                       |
| `apikeys.tf`           | Identity Toolkit-restricted server API key (`FIREBASE_WEB_API_KEY`)   |
| `artifact_registry.tf` | `keydown` Docker repo (keep 10, delete >30d)                          |
| `cloud_run.tf`         | `keydown-api` service (shape only — CI owns images), allUsers invoker |
| `wif.tf`               | GitHub Actions WIF pool/provider + SA bindings                        |

## What Terraform deliberately does NOT manage

- **Secret values** — seeded out-of-band (below).
- **Cloud Run image rollouts** — `deploy-api.yml` (`lifecycle.ignore_changes` on image).
- **App Hosting backend `web` + keydown.io domain** — console-side (GitHub connection requires console OAuth anyway); config lives in `apps/app/apphosting.yaml`.
- **Identity Platform IdP configs (Google/GitHub sign-in)** — console; would drag OAuth client secrets into state for config that never changes.
- **Firestore DB & the default bucket** — pre-exist; max blast radius, zero tunable config. TF only attaches IAM to the bucket.
- **GitHub Actions config** — CI authenticates via WIF; the only repo secret is the optional `ERROR_ALERT_EMAIL`, which feeds `var.error_alert_email` (`gh secret set ERROR_ALERT_EMAIL`). It is a secret rather than a variable and the Terraform variable is `sensitive`, so the address never shows up in the public Actions logs.
- **terraform SA's access to the state bucket** — self-referential; granted out-of-band (step 6).

## Bootstrap runbook (one-time, in order)

1. **State bucket:**
   ```sh
   gcloud storage buckets create gs://keydownio-tfstate \
     --project=keydownio --location=us-central1 --uniform-bucket-level-access
   gcloud storage buckets update gs://keydownio-tfstate --versioning
   ```
2. **Domain verification:** verify `keydown.io` in [Search Console](https://search.google.com/search-console) as your Google user (required by the Cloud Run domain mapping). Later add `terraform@keydownio.iam.gserviceaccount.com` as an additional verified owner so CI applies can manage the mapping.
3. **First apply — secrets first** (a Run revision referencing versionless secrets won't start):
   ```sh
   cd infra
   terraform init
   cp terraform.tfvars.example terraform.tfvars   # fill OAuth client ids
   terraform apply -target=google_secret_manager_secret.this
   ```
4. **Seed the 4 secrets:**
   ```sh
   openssl rand -base64 48 | tr -d '\n' | gcloud secrets versions add OAUTH_STATE_SECRET --data-file=- --project=keydownio
   printf '%s' "$GOOGLE_OAUTH_CLIENT_SECRET" | gcloud secrets versions add GOOGLE_OAUTH_CLIENT_SECRET --data-file=- --project=keydownio
   printf '%s' "$GITHUB_OAUTH_CLIENT_SECRET" | gcloud secrets versions add GITHUB_OAUTH_CLIENT_SECRET --data-file=- --project=keydownio
   printf '%s' "$RESEND_API_KEY"             | gcloud secrets versions add RESEND_API_KEY             --data-file=- --project=keydownio
   ```
5. **Full apply** (creates Cloud Run on a placeholder image, WIF, AR):
   ```sh
   terraform apply
   ```
   If any resource already exists (created by hand earlier), adopt it with a temporary `imports.tf` using `import {}` blocks — IDs:
   ```
   google_service_account.*                 projects/keydownio/serviceAccounts/<name>@keydownio.iam.gserviceaccount.com
   google_secret_manager_secret.this["X"]   projects/keydownio/secrets/X
   google_iam_workload_identity_pool.github projects/keydownio/locations/global/workloadIdentityPools/github
   google_artifact_registry_repository.keydown  projects/keydownio/locations/us-central1/repositories/keydown
   google_cloud_run_service.api             us-central1/keydown-api
   ```
6. **Out-of-band state-bucket grants:**
   ```sh
   gcloud storage buckets add-iam-policy-binding gs://keydownio-tfstate \
     --member=serviceAccount:terraform@keydownio.iam.gserviceaccount.com --role=roles/storage.objectAdmin
   gcloud storage buckets add-iam-policy-binding gs://keydownio-tfstate \
     --member=serviceAccount:tf-planner@keydownio.iam.gserviceaccount.com --role=roles/storage.objectViewer
   ```
7. **CI:** push — `infra.yml` and `deploy-api.yml` take over. The first `deploy-api.yml` run replaces the placeholder image.
8. **DNS at the registrar:**
   - `keydown.io` — A/AAAA records printed by the App Hosting console when adding the custom domain.
9. **Console-side (once):**
   - App Hosting: backend `web`, connect `iamursky/keydown`, root dir `/apps/app`, live branch `main`; custom domain `keydown.io`.
   - OAuth clients: the Google web client needs the redirect URI `https://keydown.io/api/auth/oauth/google/callback` (plus `http://localhost:3000/...` for dev); the GitHub OAuth App `KeyDown` (owned by `iamursky`) needs the callback `https://keydown.io/api/auth/oauth/github/callback`. Deleting the account or organization that owns it suspends the app (`error=application_suspended`): transfer it first.
   - Authentication → Sign-in method: enable Google + GitHub. The Google provider's Web SDK client ID must be the same client that mints the id_token (`google_oauth_client_id`), otherwise `signInWithIdp` rejects it. The GitHub provider holds the same client id and secret as the API (`github_oauth_client_id`, `GITHUB_OAUTH_CLIENT_SECRET`): change them in both places.
   - App Check: keep enforcement **off** for Authentication — the API's Identity Toolkit REST calls carry no App Check token.
   - Resend: verify the `keydown.io` domain (sender `noreply@keydown.io`); mail from an unverified domain is silently dropped.

## Notes

- Local ADC for plan/apply: `gcloud auth application-default login`.
