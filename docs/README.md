# File Explorer

A futuristic web-based file system explorer with a red and white color theme that allows dynamic navigation and viewing of files from your home directory.

## 🚀 Features

- **Dynamic File System Navigation** - Browse your actual file system in real-time
- **Text File Viewer** - Open and view text-based files with syntax highlighting
- **Futuristic UI** - Modern red/white color scheme with animations
- **Container Ready** - Packaged for Podman/Docker deployment
- **Secure** - Read-only access with proper security controls

## 📁 Quick Start

### Option 1: Direct Run
```bash
npm install
npm start
# Access at http://localhost:3001
```

### Option 2: Container (Recommended)
```bash
# Setup Podman (macOS)
./scripts/setup-podman.sh

# Run container
./scripts/run-container.sh
# Access at http://localhost:3001

# Stop container
./scripts/stop-container.sh
```

## 🎨 UI Features

- **Grid Layout** - Clean file/folder display with icons
- **Breadcrumb Navigation** - Easy path traversal
- **Search** - Real-time file filtering
- **Syntax Highlighting** - Code viewer with language support
- **Responsive Design** - Works on desktop and mobile

## 🛠️ Tech Stack

- **Backend**: Node.js + Express
- **Frontend**: Vanilla JavaScript + CSS
- **Container**: Podman/Docker
- **File Types**: Supports txt, md, js, html, css, json, py, swift, yml, yaml, xml, log, csv, sql, sh

## 🔒 Security

- **Read-only access** - Files cannot be modified through the interface
- **Path restriction** - Limited to user home directory
- **Container isolation** - Non-root user, minimal base image

## 📂 Project Structure

```
├── src/                 # Application source code
├── scripts/            # Container and deployment scripts
├── container/          # Container configuration
├── docs/              # Documentation
├── tools/             # Utility scripts
├── package.json        # Node.js dependencies
└── .gitignore         # Git ignore rules
```

## 🚀 Deployment

### Podman
```bash
./scripts/run-container.sh
```

### Docker
```bash
docker build -t file-explorer .
docker run -p 3001:3001 -v /home/user:/home/user:ro file-explorer
```

## 📄 License

MIT License - see LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 🐛 Troubleshooting

- **Podman Issues**: Run `./scripts/setup-podman.sh`
- **Port Conflicts**: Check if port 3001 is available
- **File Access**: Ensure correct home directory path in scripts

---

Built with ❤️ for modern file system exploration