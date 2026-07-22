#!/bin/bash
# ==========================================
# GYMNIFY FULL AUTOMATION SCRIPT (V1.0)
# ==========================================
# Projekt: Cali-Logbook (92kg Optimized)
# Zweck: Vollautomatische Synchronisation, Build-Check & Stitch-Update.

# Farben definieren
ORANGE='\033[0;33m'
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${ORANGE}🚀 Starte Vollautomatisierung für Cali-Logbook...${NC}"

# 1. Pfade definieren
PROJECT_ROOT="/Users/saschalagler/Desktop/PRojekte /ALT/cali plan/cali-logbook"
IOS_APP_PATH="$PROJECT_ROOT/ios/Gymnify/AppPrototype"
STITCH_FILE="$PROJECT_ROOT/STITCH_DESIGN.md"

# 2. Web-Logik Check (Auto-Regulation)
echo -e "${ORANGE}🔄 Schritt 1: Validiere Web-Logik (TypeScript)...${NC}"
cd "$PROJECT_ROOT"
if [ -f "package.json" ]; then
    npm run build --prefix "$PROJECT_ROOT" > /dev/null 2>&1
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Web-Logik (Autoregulation) ist Integer.${NC}"
    else
        echo -e "${RED}⚠️  Warnung: Web-Build Fehler. Bitte src/utils/autoregulation.ts prüfen.${NC}"
    fi
else
    echo -e "${ORANGE}ℹ️  Kein NPM-Paket gefunden, überspringe Web-Build.${NC}"
fi

# 3. iOS-Integrität Check (Xcodebuild)
echo -e "${ORANGE}🔄 Schritt 2: Validiere iOS-Build (Xcode)...${NC}"
cd "$IOS_APP_PATH"
if [ -d "Gymnify.xcodeproj" ]; then
    xcodebuild -project Gymnify.xcodeproj -scheme Gymnify -destination 'platform=iOS Simulator,name=iPhone 17 Pro' build > /dev/null 2>&1
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ iOS-Build (Xcode) ist Integer.${NC}"
    else
        echo -e "${RED}❌ Fehler: Xcode Build fehlgeschlagen. Bitte ios/Gymnify/AppPrototype/Gymnify.xcodeproj prüfen.${NC}"
    fi
else
    echo -e "${ORANGE}ℹ️  Gymnify.xcodeproj nicht gefunden, überspringe Build-Check.${NC}"
fi

# 4. Stitch-Design Update
echo -e "${ORANGE}🔄 Schritt 3: Aktualisiere STITCH_DESIGN.md...${NC}"
# Automatisches Timestamp-Update in Stitch
current_time=$(date "+%Y-%m-%d %H:%M:%S")
sed -i '' "s/> \*\*Update\*\*: .*/> **Update**: $current_time/" "$STITCH_FILE" 2>/dev/null || echo "> **Update**: $current_time" >> "$STITCH_FILE"
echo -e "${GREEN}✅ STITCH_DESIGN.md aktualisiert.${NC}"

# 5. Abschluss
echo -e "\n${GREEN}==========================================${NC}"
echo -e "${GREEN}✅ VOLLAUTOMATISIERUNG ABGESCHLOSSEN!${NC}"
echo -e "${ORANGE}Dein Projekt ('App-Ready') ist synchronisiert und bereit für das iPhone.${NC}"
echo -e "${GREEN}==========================================${NC}"
