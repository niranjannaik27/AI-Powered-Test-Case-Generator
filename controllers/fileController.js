// Polyfill for DOMMatrix (required by pdf-parse in Node.js)
if (typeof global.DOMMatrix === 'undefined') {
  global.DOMMatrix = class DOMMatrix {
    constructor(init) {
      if (init) {
        if (typeof init === 'string') {
          const m = init.match(/matrix\(([^)]+)\)/);
          if (m) {
            const values = m[1].split(',').map(v => parseFloat(v.trim()));
            this.a = values[0] || 1;
            this.b = values[1] || 0;
            this.c = values[2] || 0;
            this.d = values[3] || 1;
            this.e = values[4] || 0;
            this.f = values[5] || 0;
          } else {
            this.a = 1; this.b = 0; this.c = 0; this.d = 1; this.e = 0; this.f = 0;
          }
        } else if (Array.isArray(init)) {
          this.a = init[0] || 1;
          this.b = init[1] || 0;
          this.c = init[2] || 0;
          this.d = init[3] || 1;
          this.e = init[4] || 0;
          this.f = init[5] || 0;
        } else if (typeof init === 'object') {
          this.a = init.a ?? 1;
          this.b = init.b ?? 0;
          this.c = init.c ?? 0;
          this.d = init.d ?? 1;
          this.e = init.e ?? 0;
          this.f = init.f ?? 0;
        } else {
          this.a = 1; this.b = 0; this.c = 0; this.d = 1; this.e = 0; this.f = 0;
        }
      } else {
        this.a = 1; this.b = 0; this.c = 0; this.d = 1; this.e = 0; this.f = 0;
      }
    }
    multiply(other) {
      const a = this.a * other.a + this.c * other.b;
      const b = this.b * other.a + this.d * other.b;
      const c = this.a * other.c + this.c * other.d;
      const d = this.b * other.c + this.d * other.d;
      const e = this.a * other.e + this.c * other.f + this.e;
      const f = this.b * other.e + this.d * other.f + this.f;
      return new DOMMatrix({ a, b, c, d, e, f });
    }
    toString() {
      return `matrix(${this.a}, ${this.b}, ${this.c}, ${this.d}, ${this.e}, ${this.f})`;
    }
  };
}

const multer = require('multer');

// Load pdf-parse - version 2.4.5 exports PDFParse class
const { PDFParse } = require('pdf-parse');

// Configure multer to store files in memory
const storage = multer.memoryStorage();

// Multer configuration
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept PDF files
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

/**
 * Extracts text from a file buffer
 * @param {Buffer} fileBuffer - The file buffer to extract text from
 * @param {string} mimeType - The MIME type of the file (e.g., 'application/pdf')
 * @returns {Promise<string>} - The extracted text content
 */
async function extractTextFromFile(fileBuffer, mimeType) {
  try {
    if (mimeType === 'application/pdf') {
      // PDFParse is a class, instantiate it and use getText method
      const pdfParser = new PDFParse({ data: fileBuffer });
      const textData = await pdfParser.getText();
      return textData.text || '';
    } else {
      throw new Error(`Unsupported file type: ${mimeType}. Only PDF files are currently supported.`);
    }
  } catch (error) {
    throw new Error(`Error extracting text from file: ${error.message}`);
  }
}

module.exports = {
  upload,
  extractTextFromFile
};

