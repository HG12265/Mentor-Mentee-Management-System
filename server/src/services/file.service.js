import fs from 'fs';
import path from 'path';

class FileService {
  constructor() {
    this.uploadBasePath = process.env.UPLOAD_PATH || './uploads';
  }

  getFileUrl(category, filename) {
    if (!filename) return null;
    return `/uploads/${category}/${filename}`;
  }

  async deleteFile(filePath) {
    try {
      if (filePath && fs.existsSync(filePath)) {
        await fs.promises.unlink(filePath);
        return true;
      }
    } catch (error) {
      console.error('File deletion error:', error.message);
    }
    return false;
  }
}

export default new FileService();
