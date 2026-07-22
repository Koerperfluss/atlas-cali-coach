#!/bin/bash
# ==============================================================================
# 🚀 ATLAS CALI COACH - PRODUCTION DEPLOYMENT SCRIPT
# ==============================================================================
# Dieses Script deployt die KORREKTE Atlas App (nicht den Hub).
# Es nutzt dein Google Cloud Guthaben.
# ==============================================================================

set -e

PROJECT_ID="gen-lang-client-0285074833"
SERVICE_NAME="atlas-cali-coach" # Neuer Name um Verwechslung zu vermeiden
REGION="europe-west3"

echo "🌟 Starte Deployment für ATLAS CALI COACH..."

# Sicherstellen dass wir im richtigen Verzeichnis sind
cd "$(dirname "$0")"

echo "📦 Baue Docker Container in der Cloud..."
gcloud builds submit --tag gcr.io/$PROJECT_ID/$SERVICE_NAME

echo "🚀 Deploy auf Cloud Run..."
gcloud run deploy $SERVICE_NAME \
  --image gcr.io/$PROJECT_ID/$SERVICE_NAME \
  --platform managed \
  --region $REGION \
  --allow-unauthenticated \
  --port 8080

echo "✅ BOOM! ATLAS ist live."
echo "🌐 URL: $(gcloud run services describe $SERVICE_NAME --platform managed --region $REGION --format='value(status.url)')"
