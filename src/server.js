const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3001;
const HOME_DIR = '/Users/dsoldo';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Helper function to get file icon based on extension
function getFileIcon(filename, isDirectory) {
    if (isDirectory) return '📁';
    
    const ext = path.extname(filename).toLowerCase();
    const iconMap = {
        '.txt': '📄',
        '.md': '📝',
        '.pdf': '📄',
        '.doc': '📄',
        '.docx': '📄',
        '.jpg': '🖼️',
        '.jpeg': '🖼️',
        '.png': '🖼️',
        '.gif': '🖼️',
        '.mp4': '🎬',
        '.avi': '🎥',
        '.mov': '🎬',
        '.mp3': '🎵',
        '.zip': '🗜️',
        '.tar': '🗜️',
        '.gz': '🗜️',
        '.js': '📜',
        '.html': '🌐',
        '.css': '🎨',
        '.py': '🐍',
        '.swift': '🍎',
        '.json': '📦',
        '.yml': '🐳',
        '.yaml': '🐳',
        '.pptx': '📊',
        '.xlsx': '📈',
        '.dmg': '💿',
        '.app': '⚡',
        '.webloc': '🔗'
    };
    
    return iconMap[ext] || '📄';
}

// Helper function to format file size
function formatSize(bytes) {
    if (bytes === 0) return '0 B';
    
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const k = 1024;
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + units[i];
}

// API endpoint to get directory contents
app.get('/api/files/*', (req, res) => {
    try {
        const requestedPath = req.params[0];
        let targetPath;
        
        if (requestedPath) {
            targetPath = path.join(HOME_DIR, requestedPath);
        } else {
            targetPath = HOME_DIR;
        }
        
        // Security check - ensure path is within HOME_DIR
        if (!targetPath.startsWith(HOME_DIR)) {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        // Check if path exists and is a directory
        if (!fs.existsSync(targetPath)) {
            return res.status(404).json({ error: 'Path not found' });
        }
        
        if (!fs.statSync(targetPath).isDirectory()) {
            return res.status(400).json({ error: 'Not a directory' });
        }
        
        // Read directory contents
        const items = fs.readdirSync(targetPath);
        const files = [];
        
        for (const item of items) {
            try {
                const itemPath = path.join(targetPath, item);
                const stats = fs.statSync(itemPath);
                
                files.push({
                    name: item,
                    type: stats.isDirectory() ? 'directory' : 'file',
                    size: formatSize(stats.size),
                    icon: getFileIcon(item, stats.isDirectory()),
                    modified: stats.mtime,
                    path: path.relative(HOME_DIR, itemPath)
                });
            } catch (error) {
                // Skip files we can't read
                console.warn(`Skipping ${item}:`, error.message);
            }
        }
        
        // Sort: directories first, then files, both alphabetically
        files.sort((a, b) => {
            if (a.type !== b.type) {
                return a.type === 'directory' ? -1 : 1;
            }
            return a.name.localeCompare(b.name, undefined, { numeric: true });
        });
        
        res.json({
            path: path.relative(HOME_DIR, targetPath) || '',
            fullPath: targetPath,
            files: files,
            totalFiles: files.filter(f => f.type === 'file').length,
            totalDirectories: files.filter(f => f.type === 'directory').length
        });
        
    } catch (error) {
        console.error('Error reading directory:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// API endpoint to get current path info
app.get('/api/path/*', (req, res) => {
    try {
        const requestedPath = req.params[0];
        let targetPath;
        
        if (requestedPath) {
            targetPath = path.join(HOME_DIR, requestedPath);
        } else {
            targetPath = HOME_DIR;
        }
        
        // Security check
        if (!targetPath.startsWith(HOME_DIR)) {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        if (!fs.existsSync(targetPath)) {
            return res.status(404).json({ error: 'Path not found' });
        }
        
        const stats = fs.statSync(targetPath);
        const relativePath = path.relative(HOME_DIR, targetPath);
        
        res.json({
            path: relativePath || '',
            fullPath: targetPath,
            type: stats.isDirectory() ? 'directory' : 'file',
            size: stats.isDirectory() ? null : formatSize(stats.size),
            modified: stats.mtime
        });
        
    } catch (error) {
        console.error('Error getting path info:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// API endpoint to read file content
app.get('/api/file/*', (req, res) => {
    try {
        const requestedPath = req.params[0];
        const targetPath = path.join(HOME_DIR, requestedPath);
        
        // Security check
        if (!targetPath.startsWith(HOME_DIR)) {
            return res.status(403).json({ error: 'Access denied' });
        }
        
        if (!fs.existsSync(targetPath)) {
            return res.status(404).json({ error: 'File not found' });
        }
        
        const stats = fs.statSync(targetPath);
        
        // Only allow text files - also accept files without extension that are likely text
        const textExtensions = ['.txt', '.md', '.js', '.html', '.css', '.json', '.py', '.swift', '.yml', '.yaml', '.xml', '.log', '.csv', '.sql', '.sh', '.gitignore'];
        const ext = path.extname(targetPath).toLowerCase();
        const fileName = path.basename(targetPath);
        
        const isTextFile = textExtensions.includes(ext) || 
                          fileName === '.gitignore' || 
                          fileName.includes('README') ||
                          ext === '' || // No extension, might be text
                          fileName === 'summ'; // Allow this specific file
        
        if (!isTextFile) {
            return res.status(400).json({ error: 'File type not supported for viewing' });
        }
        
        // Check file size (limit to 5MB for performance)
        if (stats.size > 5 * 1024 * 1024) {
            return res.status(413).json({ error: 'File too large for viewing' });
        }
        
        // Try to read as UTF-8
        let content;
        try {
            content = fs.readFileSync(targetPath, 'utf-8');
        } catch (error) {
            return res.status(422).json({ error: 'Cannot read file as text' });
        }
        
        res.json({
            path: path.relative(HOME_DIR, targetPath),
            fullPath: targetPath,
            name: path.basename(targetPath),
            extension: ext,
            size: formatSize(stats.size),
            modified: stats.mtime,
            content: content
        });
        
    } catch (error) {
        console.error('Error reading file:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`File explorer server running at http://localhost:${PORT}`);
    console.log(`Serving files from: ${HOME_DIR}`);
});