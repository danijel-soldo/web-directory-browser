#!/bin/bash

# Stop File Explorer Container
# Usage: ./stop-container.sh

set -e

CONTAINER_NAME="file-explorer"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}🛑 Stopping File Explorer Container${NC}"

# Stop and remove container if it exists
if podman ps -a --format "table {{.Names}}" | grep -q "^${CONTAINER_NAME}$"; then
    echo -e "${YELLOW}🔄 Stopping container...${NC}"
    podman stop "${CONTAINER_NAME}"
    
    echo -e "${YELLOW}🗑️  Removing container...${NC}"
    podman rm "${CONTAINER_NAME}"
    
    echo -e "${GREEN}✅ Container stopped and removed successfully${NC}"
else
    echo -e "${YELLOW}ℹ️  Container '${CONTAINER_NAME}' is not running${NC}"
fi

# Optionally remove the image (uncomment if desired)
# IMAGE_NAME="file-explorer"
# if podman images --format "table {{.Repository}}" | grep -q "^${IMAGE_NAME}$"; then
#     echo -e "${YELLOW}🗑️  Removing image...${NC}"
#     podman rmi "${IMAGE_NAME}"
# fi

echo -e "${GREEN}👋 Done!${NC}"