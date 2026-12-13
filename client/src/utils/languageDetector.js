// Maps a filename's extension (e.g., "script.py") to a Monaco Editor language ID
export const detectLanguage = (fileName) => {
    // Grab everything after the last dot and normalize to lowercase
    const ext = fileName.split('.').pop()?.toLowerCase();
    const map = {
        js: 'javascript',
        jsx: 'javascript',
        ts: 'typescript',
        tsx: 'typescript',
        css: 'css',
        html: 'html',
        json: 'json',
        py: 'python',
        cpp: 'cpp',
        c: 'c',
        java: 'java',
        md: 'markdown',
        sql: 'sql',
        sh: 'shell',
    };
    return map[ext] || 'plaintext';
};