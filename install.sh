#!/bin/bash
cd "$(dirname "$0")"

echo "============================================"
echo "  PlanExtract Pro - Desktop Installation"
echo "============================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed."
    echo "Please install Node.js from https://nodejs.org"
    echo "Or run: brew install node"
    echo ""
    echo "After installing Node.js, run this installer again."
    exit 1
fi

echo "[1/6] Node.js found:"
node --version
echo ""

# Check Node.js version is 18-22 (LTS)
node scripts/check-node-version.mjs
if [ $? -ne 0 ]; then
    echo "Please install Node.js 20 LTS from https://nodejs.org"
    exit 1
fi
echo ""

# Generate .env file with fresh secrets
echo "[2/6] Generating configuration..."
node scripts/create-env.mjs
echo ""

# Install dependencies
echo "[3/6] Installing dependencies... (this may take a few minutes)"
npm install --ignore-scripts
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install dependencies."
    exit 1
fi

# Generate Prisma client
echo "   Generating Prisma client..."
npx prisma generate
echo ""

# Set up database
echo "[4/6] Setting up database..."
npx prisma db push
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to set up database."
    exit 1
fi
echo ""

# Build production version
echo "[5/6] Building production version... (this takes 1-2 minutes)"
npm run build
if [ $? -ne 0 ]; then
    echo "WARNING: Production build failed. The app will run in development mode."
fi
echo ""

# Create admin account
echo "[6/6] Creating admin account..."
echo ""
read -p "Enter admin name (e.g. John Smith): " ADMIN_NAME
read -p "Enter admin email: " ADMIN_EMAIL
read -p "Enter admin password (min 8 characters): " ADMIN_PASS

ADMIN_NAME="$ADMIN_NAME" ADMIN_EMAIL="$ADMIN_EMAIL" ADMIN_PASS="$ADMIN_PASS" node scripts/create-admin.mjs

echo ""
echo "============================================"
echo "  Installation Complete!"
echo "============================================"
echo ""
echo "To start PlanExtract Pro:"
echo "  1. Run: ./start.sh"
echo "  2. Open http://localhost:3000 in your browser"
echo "  3. Log in with your admin credentials"
echo ""
