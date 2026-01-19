class FileExplorer {
    constructor() {
        this.files = [];
        this.filteredFiles = [];
        this.currentPath = '';
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadFiles();
        this.handleDeepLink();
    }

    bindEvents() {
        const searchInput = document.getElementById('search-input');
        const refreshBtn = document.getElementById('refresh-btn');
        const backBtn = document.getElementById('back-btn');

        searchInput.addEventListener('input', (e) => this.filterFiles(e.target.value));
        refreshBtn.addEventListener('click', () => this.loadFiles());
        backBtn.addEventListener('click', () => this.navigateBack());
    }

    async loadFiles() {
        const fileGrid = document.getElementById('file-grid');
        const fileCount = document.getElementById('file-count');
        
        fileGrid.innerHTML = '<div class="loading">Scanning directory...</div>';
        fileCount.textContent = 'Loading...';

        try {
            const response = await fetch(`/api/files/${this.currentPath}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            this.files = data.files;
            this.filteredFiles = [...this.files];
            
            this.renderFiles();
            this.updateStats(data);
            this.updateNavigation();
        } catch (error) {
            fileGrid.innerHTML = '<div class="error">Error loading files. Please refresh.</div>';
            console.error('Error loading files:', error);
        }
    }

    simulateFileLoading() {
        return new Promise(resolve => setTimeout(resolve, 1500));
    }

    simulateFileLoading() {
        return new Promise(resolve => setTimeout(resolve, 500));
    }

    renderFiles() {
        const fileGrid = document.getElementById('file-grid');
        
        if (this.filteredFiles.length === 0) {
            fileGrid.innerHTML = '<div class="no-results">No files found matching your search.</div>';
            return;
        }

        fileGrid.innerHTML = this.filteredFiles.map(file => `
            <div class="file-item ${file.type === 'directory' ? 'directory' : ''}" data-name="${file.name}">
                <span class="file-icon">${file.icon}</span>
                <div class="file-name">${this.escapeHtml(file.name)}</div>
                <div class="file-size">${file.size}</div>
                <div class="file-type">${file.type}</div>
            </div>
        `).join('');

        // Add click handlers to file items
        fileGrid.querySelectorAll('.file-item').forEach(item => {
            item.addEventListener('click', () => this.handleFileClick(item.dataset.name));
        });
    }

    handleFileClick(fileName) {
        const file = this.filteredFiles.find(f => f.name === fileName);
        
        if (!file) return;
        
        if (file.type === 'directory') {
            this.navigateToDirectory(fileName);
        } else {
            this.openFile(fileName);
        }
        
        // Visual feedback
        const item = document.querySelector(`[data-name="${fileName}"]`);
        if (item) {
            item.style.animation = 'pulse 0.3s ease';
            setTimeout(() => {
                item.style.animation = '';
            }, 300);
        }
    }

    openFile(fileName) {
        const file = this.filteredFiles.find(f => f.name === fileName);
        if (!file) return;
        
        const filePath = this.currentPath ? `${this.currentPath}/${fileName}` : fileName;
        const ext = fileName.toLowerCase().split('.').pop();
        
        // Text files that can be opened in viewer
        const textExtensions = ['txt', 'md', 'js', 'html', 'css', 'json', 'py', 'swift', 'yml', 'yaml', 'xml', 'log', 'csv', 'sql', 'sh', 'gitignore'];
        
        if (textExtensions.includes(ext) || fileName === '.gitignore' || fileName.includes('README')) {
            // Open in file viewer
            window.open(`/view.html?file=${encodeURIComponent(filePath)}`, '_blank');
        } else {
            // For other files, could show preview or download
            console.log(`Non-text file clicked: ${fileName}`);
        }
    }

    navigateToDirectory(dirName) {
        this.currentPath = this.currentPath ? `${this.currentPath}/${dirName}` : dirName;
        this.loadFiles();
    }

    navigateBack() {
        if (this.currentPath) {
            const pathParts = this.currentPath.split('/');
            pathParts.pop();
            this.currentPath = pathParts.join('/');
            this.loadFiles();
        }
    }

    updateNavigation() {
        const backBtn = document.getElementById('back-btn');
        const breadcrumb = document.getElementById('breadcrumb');
        const currentPathSpan = document.getElementById('current-path');
        
        // Update back button visibility
        if (this.currentPath) {
            backBtn.classList.remove('hidden');
        } else {
            backBtn.classList.add('hidden');
        }
        
        // Update breadcrumb
        let breadcrumbHTML = '<span class="breadcrumb-item" data-path="">/Users/dsoldo</span>';
        
        if (this.currentPath) {
            const pathParts = this.currentPath.split('/');
            let currentPathBuilder = '';
            
            for (let i = 0; i < pathParts.length; i++) {
                currentPathBuilder = currentPathBuilder ? `${currentPathBuilder}/${pathParts[i]}` : pathParts[i];
                const isActive = i === pathParts.length - 1;
                breadcrumbHTML += '<span class="breadcrumb-separator">›</span>';
                breadcrumbHTML += `<span class="breadcrumb-item ${isActive ? 'active' : ''}" data-path="${currentPathBuilder}">${pathParts[i]}</span>`;
            }
        }
        
        breadcrumb.innerHTML = breadcrumbHTML;
        
        // Add click handlers to breadcrumb items
        breadcrumb.querySelectorAll('.breadcrumb-item').forEach(item => {
            item.addEventListener('click', () => {
                this.currentPath = item.dataset.path;
                this.loadFiles();
            });
        });
        
        // Update current path display
        if (this.currentPath) {
            currentPathSpan.textContent = `/Users/dsoldo/${this.currentPath}/`;
        } else {
            currentPathSpan.textContent = '/Users/dsoldo/';
        }
    }

    showFilePreview(fileName) {
        console.log(`Preview file: ${fileName}`);
        // In a real application, this would show a file preview modal
        // For now, we'll just log it
    }

    handleDeepLink() {
        const hash = window.location.hash;
        if (hash.startsWith('#path=')) {
            const path = decodeURIComponent(hash.substring(6));
            this.currentPath = path;
            this.loadFiles();
        }
    }

    filterFiles(searchTerm) {
        const term = searchTerm.toLowerCase().trim();
        
        if (term === '') {
            this.filteredFiles = [...this.files];
        } else {
            this.filteredFiles = this.files.filter(file => 
                file.name.toLowerCase().includes(term) ||
                file.type.toLowerCase().includes(term)
            );
        }
        
        this.renderFiles();
        this.updateStats();
    }

    updateStats(data = null) {
        const fileCount = document.getElementById('file-count');
        const totalFiles = document.getElementById('total-files');
        const totalDirs = document.getElementById('total-dirs');
        
        const files = this.filteredFiles.filter(f => f.type === 'file').length;
        const dirs = this.filteredFiles.filter(f => f.type === 'directory').length;
        
        fileCount.textContent = `${this.filteredFiles.length} items`;
        totalFiles.textContent = `${files} files`;
        totalDirs.textContent = `${dirs} directories`;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the file explorer when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new FileExplorer();
});

// Add some futuristic keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + R to refresh
    if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
        e.preventDefault();
        document.getElementById('refresh-btn').click();
    }
    
    // Ctrl/Cmd + F to focus search
    if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        document.getElementById('search-input').focus();
    }
    
    // Escape to clear search
    if (e.key === 'Escape') {
        const searchInput = document.getElementById('search-input');
        searchInput.value = '';
        searchInput.dispatchEvent(new Event('input'));
    }
});