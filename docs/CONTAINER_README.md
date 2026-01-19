# File Explorer - Podman Container Setup

This file explorer application can be easily packaged and run using Podman containers.

## 🐳 Container Files Created

### Dockerfile
- Multi-stage Node.js container
- Alpine Linux base for minimal size
- Non-root user for security
- Health checks included
- Port 3001 exposed

### Scripts
- `run-container.sh` - Build and run the container
- `stop-container.sh` - Stop and remove the container
- `.dockerignore` - Excludes unnecessary files

## 🚀 Quick Start

### 1. Install Podman
```bash
# macOS
brew install podman

# Ubuntu/Debian
sudo apt-get update && sudo apt-get install podman

# Fedora
sudo dnf install podman
```

### 2. Run the Container
```bash
./run-container.sh
```

This script will:
- Build the Docker image
- Run the container with your home directory mounted (read-only)
- Map port 3001 to localhost
- Show access URLs and useful commands

### 3. Access the Application
Open your browser to: http://localhost:3001

## 🔧 Configuration

The container is configured with:
- **Port**: 3001 (host) → 3001 (container)
- **Volume**: `/Users/dsoldo` (host) → `/home/user` (container, read-only)
- **User**: Non-root (nodejs:1001)
- **Restart**: `unless-stopped`

## 📋 Container Commands

```bash
# View logs
podman logs -f file-explorer

# Stop container
./stop-container.sh
# or
podman stop file-explorer

# Start container
podman start file-explorer

# Remove container
podman rm file-explorer

# Access container shell
podman exec -it file-explorer sh

# View container stats
podman stats file-explorer
```

## 🔄 Updates

To update the application:
1. Make code changes
2. Stop container: `./stop-container.sh`
3. Run again: `./run-container.sh`

## 🛡️ Security Features

- **Read-only volume**: Files cannot be modified from container
- **Non-root user**: Container runs as unprivileged user
- **Minimal base**: Alpine Linux reduces attack surface
- **Health checks**: Monitors container health

## 📁 Directory Structure

```
.
├── Dockerfile              # Container definition
├── .dockerignore          # Files to exclude
├── run-container.sh       # Start script
├── stop-container.sh      # Stop script
├── server.js             # Node.js server
├── package.json          # Dependencies
├── index.html           # Main interface
├── view.html            # File viewer
├── style.css            # Styles
├── script.js            # Frontend logic
└── README.md            # This file
```

## 🌐 Container Details

- **Base Image**: node:18-alpine
- **Working Directory**: /app
- **Exposed Port**: 3001
- **Environment**: HOME_DIR=/home/user
- **Volume**: Your home directory mounted read-only at /home/user
- **Health Check**: GET /api/files every 30 seconds