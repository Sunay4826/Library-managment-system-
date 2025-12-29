#!/bin/bash

echo "=========================================="
echo "PostgreSQL Database Setup Script"
echo "=========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if PostgreSQL is running
if ! pg_isready -h localhost -p 5432 > /dev/null 2>&1; then
    echo -e "${RED}❌ PostgreSQL is not running. Please start PostgreSQL first.${NC}"
    exit 1
fi

echo -e "${GREEN}✅ PostgreSQL is running${NC}"
echo ""

# Ask for PostgreSQL username
read -p "Enter PostgreSQL username (default: postgres): " DB_USER
DB_USER=${DB_USER:-postgres}

# Ask for PostgreSQL password
echo -e "${YELLOW}Note: You'll be prompted for your PostgreSQL password${NC}"
read -sp "Enter PostgreSQL password for user '$DB_USER': " DB_PASSWORD
echo ""

# Ask for database name
read -p "Enter database name (default: library_db): " DB_NAME
DB_NAME=${DB_NAME:-library_db}

# Try to create database
echo ""
echo "Creating database '$DB_NAME'..."

export PGPASSWORD="$DB_PASSWORD"

# Check if database exists
if psql -U "$DB_USER" -h localhost -d postgres -tc "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME'" | grep -q 1; then
    echo -e "${YELLOW}⚠️  Database '$DB_NAME' already exists${NC}"
    read -p "Do you want to drop and recreate it? (y/N): " RECREATE
    if [[ $RECREATE =~ ^[Yy]$ ]]; then
        psql -U "$DB_USER" -h localhost -d postgres -c "DROP DATABASE $DB_NAME;" 2>/dev/null
        echo "Dropped existing database"
    else
        echo "Using existing database"
    fi
fi

# Create database if it doesn't exist
if ! psql -U "$DB_USER" -h localhost -d postgres -tc "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME'" | grep -q 1; then
    if psql -U "$DB_USER" -h localhost -d postgres -c "CREATE DATABASE $DB_NAME;" 2>/dev/null; then
        echo -e "${GREEN}✅ Database '$DB_NAME' created successfully${NC}"
    else
        echo -e "${RED}❌ Failed to create database. Please check your credentials.${NC}"
        exit 1
    fi
else
    echo -e "${GREEN}✅ Database '$DB_NAME' exists${NC}"
fi

# Update .env file
echo ""
echo "Updating .env file..."

ENV_FILE="server/.env"

cat > "$ENV_FILE" << EOF
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=$DB_NAME
DB_USER=$DB_USER
DB_PASSWORD=$DB_PASSWORD

# Server Configuration
PORT=5000
NODE_ENV=development

# File Upload Configuration
UPLOAD_DIR=uploads
EOF

echo -e "${GREEN}✅ .env file updated successfully${NC}"
echo ""
echo "=========================================="
echo "Setup Complete!"
echo "=========================================="
echo ""
echo "Database Configuration:"
echo "  Host: localhost"
echo "  Port: 5432"
echo "  Database: $DB_NAME"
echo "  User: $DB_USER"
echo ""
echo "You can now restart your server with: npm run dev"
echo ""

unset PGPASSWORD

