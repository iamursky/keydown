# One-time bootstrap (manual, not in Terraform):
#   gcloud storage buckets create gs://keydownio-tfstate \
#     --project=keydownio --location=us-central1 --uniform-bucket-level-access
#   gcloud storage buckets update gs://keydownio-tfstate --versioning
terraform {
  backend "gcs" {
    bucket = "keydownio-tfstate"
    prefix = "prod"
  }
}
