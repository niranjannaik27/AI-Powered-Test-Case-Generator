<<<<<<< HEAD
# AI-Powered Test Case Generator

A Node.js Express backend application that automatically generates test cases from requirement documents using Google Gemini AI. The application extracts text from PDF documents, generates comprehensive test cases (Positive and Negative scenarios), and stores them in a Supabase PostgreSQL database. Test cases can be exported to CSV format for import into TestRail.

## Features

- 📄 **PDF Document Processing**: Upload and extract text from PDF requirement documents
- 🤖 **AI-Powered Generation**: Uses Google Gemini AI to generate detailed test cases
- 📊 **Database Storage**: Stores test cases in Supabase (PostgreSQL) with full metadata
- 🔍 **Filtering & Search**: Query test cases by module, type, and priority
- 📥 **CSV Export**: Export test cases in TestRail-compatible CSV format
- ✅ **Comprehensive Test Cases**: Generates Positive and Negative test scenarios with Boundary Value Analysis

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: Supabase (PostgreSQL)
- **AI Service**: Google Gemini AI (gemini-2.5-flash)
- **File Processing**: Multer, pdf-parse
- **Environment**: dotenv

## Project Structure

```
Niranjan/
├── config/
│   └── supabaseClient.js      # Supabase client configuration
├── controllers/
│   └── fileController.js      # File upload and PDF text extraction
├── routes/
│   └── testCaseRoutes.js     # API routes for test case operations
├── services/
│   └── aiService.js          # Google Gemini AI integration
├── server.js                  # Express server setup
├── package.json               # Dependencies and scripts
├── create_table.sql           # Database schema
├── test-upload.html          # Test HTML page for file uploads
└── README.md                 # This file
```

## Prerequisites

- Node.js (v20.9.0 or higher)
- npm or yarn
- Supabase account and project
- Google AI Studio account (for Gemini API key)

## Installation

1. **Clone or navigate to the project directory**

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create a `.env` file in the root directory:**
   ```env
   PORT=3000
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   GEMINI_API_KEY=your_gemini_api_key
   ```

4. **Set up Supabase database:**
   - Go to your Supabase project dashboard
   - Navigate to SQL Editor
   - Run the SQL query from `create_table.sql` to create the `generated_test_cases` table

## Getting API Keys

### Supabase Credentials
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Navigate to **Settings** → **API**
4. Copy:
   - **Project URL** → `SUPABASE_URL`
   - **anon/public key** → `SUPABASE_ANON_KEY`

### Google Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy the key → `GEMINI_API_KEY`

## Database Schema

The `generated_test_cases` table structure:

| Column | Type | Description |
|--------|------|-------------|
| `id` | BIGSERIAL | Primary key, auto-increment |
| `module_name` | TEXT | Module/feature name |
| `requirement_id` | TEXT | Requirement identifier |
| `test_type` | TEXT | Positive or Negative |
| `priority` | TEXT | High, Medium, or Low |
| `test_case_json` | JSONB | Full test case details (title, steps, expected_result) |
| `created_at` | TIMESTAMP | Creation timestamp |

## API Endpoints

### 1. Generate Test Cases
**POST** `/api/generate`

Upload a PDF document to generate test cases.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body: Form data with field name `document` (PDF file)

**Example using cURL:**
```bash
curl -X POST http://localhost:3000/api/generate \
  -F "document=@/path/to/requirement.pdf"
```

**Response:**
```json
{
  "success": true,
  "message": "Successfully generated and saved 27 test case(s)",
  "count": 27
}
```

### 2. Get Test Cases
**GET** `/api/testcases`

Fetch test cases with optional filtering.

**Query Parameters:**
- `module` - Filter by module name
- `type` - Filter by test type (Positive/Negative)
- `priority` - Filter by priority (High/Medium/Low)

**Examples:**
```bash
# Get all test cases
GET http://localhost:3000/api/testcases

# Filter by module
GET http://localhost:3000/api/testcases?module=User Authentication

# Filter by type
GET http://localhost:3000/api/testcases?type=Positive

# Filter by priority
GET http://localhost:3000/api/testcases?priority=High

# Combine filters
GET http://localhost:3000/api/testcases?module=Login&type=Negative&priority=High
```

**Response:**
```json
{
  "success": true,
  "count": 5,
  "filters": {
    "module": "User Authentication",
    "type": "Positive",
    "priority": null
  },
  "data": [
    {
      "id": 1,
      "module_name": "User Authentication",
      "requirement_id": "REQ-001",
      "test_type": "Positive",
      "priority": "High",
      "test_case_json": {
        "title": "User Login with Valid Credentials",
        "steps": ["step 1", "step 2"],
        "expected_result": "User should be logged in successfully"
      },
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### 3. Export Test Cases to CSV
**GET** `/api/export-csv`

Export all test cases to CSV format for TestRail import.

**Example:**
```bash
GET http://localhost:3000/api/export-csv
```

**Response:**
- Content-Type: `text/csv`
- Content-Disposition: `attachment; filename="test_cases_YYYY-MM-DD.csv"`
- Downloads a CSV file with columns: Title, Preconditions, Steps, Expected Result, Priority, Type

## Running the Server

**Start the server:**
```bash
npm start
```

Or:
```bash
node server.js
```

The server will start on the port specified in your `.env` file (default: 3000).

**Test the server:**
```bash
curl http://localhost:3000/
# Should return: "Server is running"
```

## Testing the API

### Using the Test HTML Page

1. Open `test-upload.html` in your browser
2. Select a PDF file
3. Click "Generate Test Cases"
4. View the results

### Using cURL

**Generate test cases:**
```bash
curl -X POST http://localhost:3000/api/generate \
  -F "document=@/path/to/your/requirement.pdf"
```

**Get test cases:**
```bash
curl http://localhost:3000/api/testcases
```

**Export CSV:**
```bash
curl http://localhost:3000/api/export-csv -o test_cases.csv
```

### Using Postman/Thunder Client

1. **POST /api/generate:**
   - Method: POST
   - Body: form-data
   - Key: `document` (type: File)
   - Value: Select your PDF file

2. **GET /api/testcases:**
   - Method: GET
   - Add query parameters as needed

3. **GET /api/export-csv:**
   - Method: GET
   - Response will download as CSV file

## AI Test Case Generation

The AI service uses Google Gemini to analyze requirement documents and generate test cases with:

- **Positive Test Cases**: Valid scenarios and happy paths
- **Negative Test Cases**: Invalid inputs, error conditions
- **Boundary Value Analysis**: Edge cases and boundary conditions

Each test case includes:
- Module name
- Requirement mapping
- Test case title
- Type (Positive/Negative)
- Priority (High/Medium/Low)
- Detailed steps
- Expected results

## CSV Export Format

The exported CSV file is formatted for TestRail import with the following columns:

1. **Title** - Test case title
2. **Preconditions** - Requirement ID
3. **Steps** - Numbered list of test steps
4. **Expected Result** - Expected outcome
5. **Priority** - Test priority
6. **Type** - Positive or Negative

## Error Handling

The API includes comprehensive error handling for:
- Missing or invalid file uploads
- PDF text extraction failures
- AI service errors
- Database connection issues
- Invalid query parameters

All errors return JSON responses with descriptive error messages.

## Dependencies

```json
{
  "@google/generative-ai": "^0.24.1",
  "@supabase/supabase-js": "^2.86.0",
  "cors": "^2.8.5",
  "dotenv": "^17.2.3",
  "express": "^5.1.0",
  "multer": "^2.0.2",
  "pdf-parse": "^2.4.5"
}
```

## Troubleshooting

### DOMMatrix Error
If you encounter `DOMMatrix is not defined`, the polyfill is already included in `controllers/fileController.js`. Ensure the polyfill loads before `pdf-parse`.

### Missing Environment Variables
Ensure all required environment variables are set in your `.env` file:
- `PORT`
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `GEMINI_API_KEY`

### File Upload Issues
- Ensure the field name is exactly `document` (case-sensitive)
- Use `multipart/form-data` content type
- Maximum file size: 10MB
- Only PDF files are accepted

### Database Connection
- Verify your Supabase credentials
- Ensure the `generated_test_cases` table exists
- Check Supabase project status

## Future Enhancements

Potential improvements:
- Authentication and authorization
- Support for multiple file formats (Word, Excel)
- Test case editing and updating
- Bulk operations
- Advanced filtering and search
- Test case templates
- Integration with other test management tools

## License

ISC

## Author

Built with Node.js, Express, Supabase, and Google Gemini AI.

=======
# AI-Powered-Test-Case-Generator
An AI-powered RAG system built with Node.js &amp; Express that converts PDF requirement documents into structured test cases. Using ChromaDB for semantic retrieval and Google Gemini AI for generation, it creates positive and negative scenarios, stores results in Supabase, and provides a frontend with CSV exports for TestRail reducing manual QA effort.
>>>>>>> 1544d33279dc9b1ce03a938b0abee2ac297b93aa
