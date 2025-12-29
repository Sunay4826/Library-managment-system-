#!/bin/bash

echo "=========================================="
echo "PostgreSQL Connection Helper"
echo "=========================================="
echo ""

# Try to find PostgreSQL user
echo "Step 1: Finding PostgreSQL setup..."
echo ""

# Check if postgres user exists
if psql -U postgres -d postgres -c "SELECT 1;" 2>/dev/null | grep -q 1; then
    DB_USER="postgres"
    echo "✅ Found 'postgres' user"
elif psql -U $(whoami) -d postgres -c "SELECT 1;" 2>/dev/null | grep -q 1; then
    DB_USER=$(whoami)
    echo "✅ Found user: $DB_USER"
else
    echo "⚠️  Could not auto-detect user. You'll need to provide credentials."
    read -p "Enter PostgreSQL username: " DB_USER
fi

echo ""
echo "Step 2: Creating database..."
echo ""
echo "You'll be prompted for your PostgreSQL password."
echo "If you don't have a password set, try pressing Enter."
echo ""

# Try to create database
read -sp "Enter PostgreSQL password (or press Enter if no password): " DB_PASSWORD
echo ""

export PGPASSWORD="$DB_PASSWORD"

# Create database
if psql -U "$DB_USER" -h localhost -d postgres -c "CREATE DATABASE library_db;" 2>/dev/null; then
    echo "✅ Database 'library_db' created successfully!"
elif psql -U "$DB_USER" -h localhost -d postgres -tc "SELECT 1 FROM pg_database WHERE datname = 'library_db'" 2>/dev/null | grep -q 1; then
    echo "✅ Database 'library_db' already exists!"
else
    echo "❌ Failed to create database. Please check your credentials."
    echo ""
    echo "Try these commands manually:"
    echo "  psql -U $DB_USER -d postgres"
    echo "  CREATE DATABASE library_db;"
    echo "  \q"
    exit 1
fi

echo ""
echo "Step 3: Updating .env file..."
echo ""

# Update .env file
cat > "server/.env" << EOF
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=library_db
DB_USER=$DB_USER
DB_PASSWORD=$DB_PASSWORD

# Server Configuration
PORT=5000
NODE_ENV=development

# File Upload Configuration
UPLOAD_DIR=uploads
EOF

echo "✅ .env file updated!"
echo ""
echo "=========================================="
echo "Setup Complete!"
echo "=========================================="
echo ""
echo "Your database configuration:"
echo "  User: $DB_USER"
echo "  Database: library_db"
echo ""
echo "Now restart your server:"
echo "  1. Stop current server (Ctrl+C)"
echo "  2. Run: npm run dev"
echo ""

unset PGPASSWORD

