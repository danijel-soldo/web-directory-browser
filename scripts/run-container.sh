#!/bin/bash

# File Explorer Podman Container Runner
# Usage: ./run-container.sh

set -e

# Configuration
CONTAINER_NAME="file-explorer"
IMAGE_NAME="file-explorer"
PORT="3001"
HOME_DIR="/Users/dsoldo"  # Change this to your actual home directory

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Starting File Explorer Container Setup${NC}"

# Check if Podman is installed
if ! command -v podman &> /dev/null; then
    echo -e "${RED}❌ Podman is not installed. Please install Podman first.${NC}"
    echo "On macOS: brew install podman"
    echo "On Linux: sudo apt-get install podman (Ubuntu/Debian) or sudo dnf install podman (Fedora)"
    exit 1
fi

# Check if Podman machine is running (macOS specific)
if [[ "$OSTYPE" == "darwin"* ]]; then
    if ! podman machine list | grep -q "Currently running"; then
        echo -e "${YELLOW}🔄 Podman machine is not running. Starting it...${NC}"
        podman machine start
        sleep 3
        
        # Set up Podman environment
        eval $(podman machine env)
    fi
    
    # Always ensure environment is set
    eval $(podman machine env) 2>/dev/null || true
fi

# Stop and remove existing container if it exists
if podman ps -a --format "table {{.Names}}" | grep -q "^${CONTAINER_NAME}$"; then
    echo -e "${YELLOW}🔄 Stopping existing container...${NC}"
    podman stop "${CONTAINER_NAME}" || true
    podman rm "${CONTAINER_NAME}" || true
fi

# Remove existing image if it exists
if podman images --format "table {{.Repository}}" | grep -q "^${IMAGE_NAME}$"; then
    echo -e "${YELLOW}🔄 Removing existing image...${NC}"
    podman rmi "${IMAGE_NAME}" || true
fi

# Build the image
echo -e "${GREEN}🔨 Building Docker image...${NC}"
podman build -t "${IMAGE_NAME}" -f container/Dockerfile .

# Check if home directory exists
if [ ! -d "${HOME_DIR}" ]; then
    echo -e "${RED}❌ Home directory ${HOME_DIR} does not exist.${NC}"
    echo "Please update the HOME_DIR variable in this script to match your actual home directory."
    exit 1
fi

# Run the container
echo -e "${GREEN}🏃 Starting container...${NC}"
podman run -d \
    --name "${CONTAINER_NAME}" \
    -p "${PORT}:3001" \
    -v "${HOME_DIR}:/home/user:ro" \
    -e HOME_DIR="/home/user" \
    --restart unless-stopped \
    "${IMAGE_NAME}"

# Wait a moment for the container to start
sleep 3

# Check if container is running
if podman ps --format "table {{.Names}}" | grep -q "^${CONTAINER_NAME}$"; then
    echo -e "${GREEN}✅ Container is running successfully!${NC}"
    echo -e "${GREEN}🌐 Access the file explorer at: http://localhost:${PORT}${NC}"
    echo -e "${GREEN}📁 Exploring directory: ${HOME_DIR}${NC}"
    echo ""
    echo -e "${YELLOW}📋 Useful commands:${NC}"
    echo "  View logs:     podman logs -f ${CONTAINER_NAME}"
    echo "  Stop:         podman stop ${CONTAINER_NAME}"
    echo "  Start:        podman start ${CONTAINER_NAME}"
    echo "  Remove:       podman rm ${CONTAINER_NAME}"
    echo "  Shell access: podman exec -it ${CONTAINER_NAME} sh"
    echo ""
    echo -e "${YELLOW}🔧 To update the app:${NC}"
    echo "  1. Stop container: podman stop ${CONTAINER_NAME}"
    echo "  2. Remove container: podman rm ${CONTAINER_NAME}"
    echo "  3. Run this script again: ./run-container.sh"
else
    echo -e "${RED}❌ Container failed to start. Check logs:${NC}"
    podman logs "${CONTAINER_NAME}"
    exit 1
fi