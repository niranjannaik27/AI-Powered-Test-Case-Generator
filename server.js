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

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const testCaseRoutes = require('./routes/testCaseRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get('/', (req, res) => {
  res.send('Server is running');
});

// API routes
app.use('/api', testCaseRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error('Global error handler:', err);
  if (err instanceof Error) {
    res.status(500).json({
      error: err.message || 'An error occurred',
      details: err.stack
    });
  } else {
    res.status(500).json({
      error: 'An unknown error occurred'
    });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

