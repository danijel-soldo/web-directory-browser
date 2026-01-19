#!/bin/bash

# Podman Machine Setup for macOS
# Fixes the Podman socket connection issue

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🔧 Setting up Podman for macOS${NC}"

# Check if Podman is installed
if ! command -v podman &> /dev/null; then
    echo -e "${RED}❌ Podman is not installed. Please install Podman first.${NC}"
    echo "On macOS: brew install podman"
    exit 1
fi

# Check if Podman machine exists
echo -e "${YELLOW}🔍 Checking Podman machine status...${NC}"
if ! podman machine list | grep -q "Currently running"; then
    echo -e "${YELLOW}🏗️  Initializing Podman machine...${NC}"
    
    # Initialize Podman machine
    podman machine init
    
    # Start Podman machine
    echo -e "${YELLOW}🚀 Starting Podman machine...${NC}"
    podman machine start
    
    # Wait a moment for machine to fully start
    sleep 5
    
    echo -e "${GREEN}✅ Podman machine started successfully!${NC}"
else
    echo -e "${GREEN}✅ Podman machine is already running${NC}"
fi

# Set up environment
echo -e "${YELLOW}🔧 Setting up Podman environment...${NC}"
eval $(podman machine env)

# Test Podman connection
echo -e "${YELLOW}🧪 Testing Podman connection...${NC}"
if podman ps &> /dev/null; then
    echo -e "${GREEN}✅ Podman is working correctly!${NC}"
else
    echo -e "${RED}❌ Podman connection failed. Please try:${NC}"
    echo "  1. Restart your terminal"
    echo "  2. Run: podman machine restart"
    echo "  3. Run: eval \$(podman machine env)"
    exit 1
fi

echo ""
echo -e "${GREEN}🎉 Setup complete! You can now run:${NC}"
echo "  ./run-container.sh"

# Instructions for manual setup
echo ""
echo -e "${YELLOW}📋 Manual setup (if needed):${NC}"
echo "  - Start machine: podman machine start"
echo "  - Set environment: eval \$(podman machine env)"
echo "  - Check status: podman machine list"
echo "  - Restart if needed: podman machine restart"