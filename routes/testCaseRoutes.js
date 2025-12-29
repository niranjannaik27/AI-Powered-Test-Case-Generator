// // const express = require('express');
// // const router = express.Router();
// // const multer = require('multer');

// // const { upload, extractTextFromFile } = require('../controllers/fileController');
// // const { indexDocument, generateTestCases } = require('../services/aiService');
// // const supabase = require('../config/supabaseClient');



// // /**
// //  * POST /api/generate
// //  * Accepts a PDF file upload and generates test cases using AI
// //  */
// // router.post('/generate', (req, res, next) => {
// //   // Log request details for debugging
// //   console.log('Request Content-Type:', req.headers['content-type']);
// //   console.log('Request method:', req.method);

// //   // Check if Content-Type is multipart/form-data
// //   const contentType = req.headers['content-type'] || '';
// //   if (!contentType.includes('multipart/form-data')) {
// //     return res.status(400).json({
// //       error: 'Invalid Content-Type. Expected multipart/form-data.',
// //       received: contentType,
// //       hint: 'Make sure you are sending the request as form-data, not JSON or x-www-form-urlencoded'
// //     });
// //   }

// //   upload.single('document')(req, res, (err) => {
// //     // Handle multer errors
// //     if (err instanceof multer.MulterError) {
// //       console.error('MulterError:', err.code, err.message);
// //       if (err.code === 'LIMIT_FILE_SIZE') {
// //         return res.status(400).json({ error: 'File too large. Maximum size is 10MB.' });
// //       }
// //       if (err.code === 'LIMIT_UNEXPECTED_FILE' || err.message === 'Field name missing' || err.message.includes('Unexpected field')) {
// //         return res.status(400).json({
// //           error: 'Field name missing or incorrect. Please ensure you are sending the file with the field name "document" in multipart/form-data format.',
// //           hint: 'When using form-data, make sure the field name is exactly "document" (case-sensitive)',
// //           receivedContentType: contentType
// //         });
// //       }
// //       return res.status(400).json({ error: `File upload error: ${err.message}`, code: err.code });
// //     }
// //     // Handle other errors
// //     if (err) {
// //       console.error('Upload error:', err);
// //       return res.status(400).json({ error: `Upload error: ${err.message}` });
// //     }
// //     next();
// //   });
// // }, async (req, res) => {
// //   try {
// //     // Check if file was uploaded
// //     if (!req.file) {
// //       return res.status(400).json({ error: 'No file uploaded. Please upload a PDF document.' });
// //     }

// //     const filename = req.file.originalname;

// //     // Insert document upload record
// //     const { data: uploadData, error: uploadError } = await supabase
// //       .from('document_uploads')
// //       .insert({ filename: filename })
// //       .select()
// //       .single();

// //     if (uploadError) {
// //       console.error('Error inserting document upload record:', uploadError);
// //       return res.status(500).json({
// //         error: 'Failed to record document upload',
// //         details: uploadError.message
// //       });
// //     }

// //     const uploadId = uploadData.id;

// //     // Extract text from the uploaded PDF
// //     const requirementText = await extractTextFromFile(req.file.buffer, req.file.mimetype);

// //     if (!requirementText || requirementText.trim().length === 0) {
// //       return res.status(400).json({ error: 'Could not extract text from the PDF. Please ensure the PDF contains readable text.' });
// //     }

// //     // Generate test cases using AI
// //     //const testCasesArray = await generateTestCases(requirementText);

// //     await indexDocument(requirementText, uploadId);

// //     const testCasesArray = await generateTestCases({ uploadId });


// //     // Validate that we received an array
// //     if (!Array.isArray(testCasesArray)) {
// //       return res.status(500).json({ error: 'Invalid response from AI service. Expected an array of test cases.' });
// //     }

// //     // Insert each test case into Supabase
// //     const insertPromises = testCasesArray.map(async (testCase) => {
// //       const { data, error } = await supabase
// //         .from('generated_test_cases')
// //         .insert({
// //           module_name: testCase.module || 'Unknown',
// //           requirement_id: testCase.requirement_mapping || 'N/A',
// //           test_type: testCase.type || 'Positive',
// //           priority: testCase.priority || 'Medium',
// //           upload_id: uploadId, // Link to the upload record
// //           test_case_json: {
// //             title: testCase.title,
// //             steps: testCase.steps || [],
// //             expected_result: testCase.expected_result
// //           }
// //         })
// //         .select();

// //       if (error) {
// //         console.error('Error inserting test case:', error);
// //         throw error;
// //       }

// //       return data;
// //     });

// //     // Wait for all inserts to complete
// //     await Promise.all(insertPromises);

// //     // Return success message with count
// //     res.status(200).json({
// //       success: true,
// //       message: `Successfully generated and saved ${testCasesArray.length} test case(s)`,
// //       count: testCasesArray.length,
// //       uploadId: uploadId
// //     });

// //   } catch (error) {
// //     console.error('Error in /api/generate:', error);
// //     res.status(500).json({
// //       error: 'An error occurred while processing your request',
// //       details: error.message
// //     });
// //   }
// // });

// // /**
// //  * GET /api/testcases
// //  * Fetches test cases from the database with optional filtering
// //  * Query parameters:
// //  *   - upload_id: Filter by upload ID (UUID)
// //  *   - module: Filter by module name
// //  *   - type: Filter by test type (Positive/Negative)
// //  *   - priority: Filter by priority (High/Medium/Low)
// //  */
// // router.get('/testcases', async (req, res) => {
// //   try {
// //     const { upload_id, module, type, priority } = req.query;

// //     // Start building the query
// //     let query = supabase
// //       .from('generated_test_cases')
// //       .select('*')
// //       .order('created_at', { ascending: false });

// //     // Apply filters dynamically based on query parameters
// //     if (upload_id) {
// //       query = query.eq('upload_id', upload_id);
// //     } else {
// //       // If no upload_id provided, fetch the most recent upload
// //       const { data: recentUpload, error: recentError } = await supabase
// //         .from('document_uploads')
// //         .select('id')
// //         .order('created_at', { ascending: false })
// //         .limit(1)
// //         .single();

// //       if (!recentError && recentUpload) {
// //         query = query.eq('upload_id', recentUpload.id);
// //       } else {
// //         // No uploads found or error, return empty array
// //         return res.status(200).json({
// //           success: true,
// //           count: 0,
// //           filters: {
// //             upload_id: null,
// //             module: module || null,
// //             type: type || null,
// //             priority: priority || null
// //           },
// //           data: []
// //         });
// //       }
// //     }

// //     if (module) {
// //       query = query.eq('module_name', module);
// //     }

// //     if (type) {
// //       query = query.eq('test_type', type);
// //     }

// //     if (priority) {
// //       query = query.eq('priority', priority);
// //     }

// //     // Execute the query
// //     const { data, error } = await query;

// //     if (error) {
// //       console.error('Error fetching test cases:', error);
// //       return res.status(500).json({
// //         error: 'Error fetching test cases from database',
// //         details: error.message
// //       });
// //     }

// //     // Return the data
// //     res.status(200).json({
// //       success: true,
// //       count: data ? data.length : 0,
// //       filters: {
// //         upload_id: upload_id || (data.length > 0 ? data[0].upload_id : null),
// //         module: module || null,
// //         type: type || null,
// //         priority: priority || null
// //       },
// //       data: data || []
// //     });

// //   } catch (error) {
// //     console.error('Error in /api/testcases:', error);
// //     res.status(500).json({
// //       error: 'An error occurred while fetching test cases',
// //       details: error.message
// //     });
// //   }
// // });

// // /**
// //  * GET /api/history
// //  * Fetches all document upload records
// //  */
// // router.get('/history', async (req, res) => {
// //   try {
// //     const { data, error } = await supabase
// //       .from('document_uploads')
// //       .select('*')
// //       .order('created_at', { ascending: false });

// //     if (error) {
// //       console.error('Error fetching history:', error);
// //       return res.status(500).json({
// //         error: 'Error fetching history from database',
// //         details: error.message
// //       });
// //     }

// //     res.status(200).json({
// //       success: true,
// //       count: data ? data.length : 0,
// //       data: data || []
// //     });

// //   } catch (error) {
// //     console.error('Error in /api/history:', error);
// //     res.status(500).json({
// //       error: 'An error occurred while fetching history',
// //       details: error.message
// //     });
// //   }
// // });

// // /**
// //  * DELETE /api/history/:id
// //  * Deletes a document upload record by ID
// //  * Associated test cases will be automatically deleted via ON DELETE CASCADE
// //  */
// // router.delete('/history/:id', async (req, res) => {
// //   try {
// //     const { id } = req.params;

// //     if (!id) {
// //       return res.status(400).json({ error: 'Missing upload ID' });
// //     }

// //     const { error } = await supabase
// //       .from('document_uploads')
// //       .delete()
// //       .eq('id', id);

// //     if (error) {
// //       console.error('Error deleting history record:', error);
// //       return res.status(500).json({
// //         error: 'Error deleting history record',
// //         details: error.message
// //       });
// //     }

// //     res.status(200).json({
// //       success: true,
// //       message: 'Successfully deleted upload record and associated test cases'
// //     });

// //   } catch (error) {
// //     console.error('Error in /api/history/:id:', error);
// //     res.status(500).json({
// //       error: 'An error occurred while deleting history record',
// //       details: error.message
// //     });
// //   }
// // });

// // /**
// //  * Helper function to escape CSV values
// //  * Handles commas, quotes, and newlines
// //  */
// // function escapeCsvValue(value) {
// //   if (value === null || value === undefined) {
// //     return '';
// //   }

// //   const stringValue = String(value);

// //   // If value contains comma, quote, or newline, wrap in quotes and escape quotes
// //   if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
// //     return `"${stringValue.replace(/"/g, '""')}"`;
// //   }

// //   return stringValue;
// // }

// // /**
// //  * GET /api/export-csv
// //  * Exports all test cases to CSV format compatible with TestRail
// //  * Headers: Title, Preconditions, Steps, Expected Result, Priority, Type
// //  */
// // router.get('/export-csv', async (req, res) => {
// //   try {
// //     // Fetch all test cases from Supabase
// //     const { data, error } = await supabase
// //       .from('generated_test_cases')
// //       .select('*')
// //       .order('created_at', { ascending: false });

// //     if (error) {
// //       console.error('Error fetching test cases for CSV export:', error);
// //       return res.status(500).json({
// //         error: 'Error fetching test cases from database',
// //         details: error.message
// //       });
// //     }

// //     if (!data || data.length === 0) {
// //       return res.status(404).json({
// //         error: 'No test cases found to export'
// //       });
// //     }

// //     // CSV Headers
// //     const headers = ['Title', 'Preconditions', 'Steps', 'Expected Result', 'Priority', 'Type'];

// //     // Build CSV rows
// //     const csvRows = [headers.map(escapeCsvValue).join(',')];

// //     // Process each test case
// //     for (const testCase of data) {
// //       const testCaseJson = testCase.test_case_json || {};

// //       // Extract values
// //       const title = testCaseJson.title || '';
// //       const preconditions = testCase.requirement_id || '';

// //       // Format steps - join array items with newlines or numbered format
// //       let steps = '';
// //       if (Array.isArray(testCaseJson.steps) && testCaseJson.steps.length > 0) {
// //         steps = testCaseJson.steps
// //           .map((step, index) => `${index + 1}. ${step}`)
// //           .join('\n');
// //       }

// //       const expectedResult = testCaseJson.expected_result || '';
// //       const priority = testCase.priority || '';
// //       const type = testCase.test_type || '';

// //       // Build CSV row
// //       const row = [
// //         title,
// //         preconditions,
// //         steps,
// //         expectedResult,
// //         priority,
// //         type
// //       ].map(escapeCsvValue);

// //       csvRows.push(row.join(','));
// //     }

// //     // Join all rows with newlines
// //     const csvContent = csvRows.join('\n');

// //     // Set headers for file download
// //     const filename = `test_cases_${new Date().toISOString().split('T')[0]}.csv`;

// //     res.setHeader('Content-Type', 'text/csv');
// //     res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

// //     // Send CSV content
// //     res.status(200).send(csvContent);

// //   } catch (error) {
// //     console.error('Error in /api/export-csv:', error);
// //     res.status(500).json({
// //       error: 'An error occurred while exporting test cases',
// //       details: error.message
// //     });
// //   }
// // });

// // module.exports = router;




// const express = require('express');
// const router = express.Router();
// const multer = require('multer');

// const { upload, extractTextFromFile } = require('../controllers/fileController');
// const { indexDocument, generateTestCases } = require('../services/aiService');
// const supabase = require('../config/supabaseClient');

// /**
//  * POST /api/generate
//  * Accepts a PDF file upload and generates test cases using AI (RAG)
//  */
// router.post('/generate', (req, res, next) => {
//   console.log('Request Content-Type:', req.headers['content-type']);
//   console.log('Request method:', req.method);

//   const contentType = req.headers['content-type'] || '';
//   if (!contentType.includes('multipart/form-data')) {
//     return res.status(400).json({
//       error: 'Invalid Content-Type. Expected multipart/form-data.'
//     });
//   }

//   upload.single('document')(req, res, (err) => {
//     if (err instanceof multer.MulterError) {
//       return res.status(400).json({ error: err.message });
//     }
//     if (err) {
//       return res.status(400).json({ error: err.message });
//     }
//     next();
//   });
// }, async (req, res) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({ error: 'No file uploaded' });
//     }

//     const filename = req.file.originalname;

//     const { data: uploadData, error: uploadError } = await supabase
//       .from('document_uploads')
//       .insert({ filename })
//       .select()
//       .single();

//     if (uploadError) {
//       throw uploadError;
//     }

//     const uploadId = uploadData.id;

//     const requirementText = await extractTextFromFile(
//       req.file.buffer,
//       req.file.mimetype
//     );

//     if (!requirementText.trim()) {
//       return res.status(400).json({ error: 'No readable text found in PDF' });
//     }

//     // ✅ RAG indexing
//     await indexDocument(requirementText, uploadId);

//     // ✅ RAG-based generation
//     const testCasesArray = await generateTestCases({ uploadId });

//     if (!Array.isArray(testCasesArray)) {
//       return res.status(500).json({ error: 'Invalid AI response format' });
//     }

//     const insertPromises = testCasesArray.map(tc =>
//       supabase.from('generated_test_cases').insert({
//         module_name: tc.module || 'Unknown',
//         requirement_id: tc.requirement_mapping || 'N/A',
//         test_type: tc.type || 'Positive',
//         priority: tc.priority || 'Medium',
//         upload_id: uploadId,
//         test_case_json: {
//           title: tc.title,
//           steps: tc.steps || [],
//           expected_result: tc.expected_result
//         }
//       })
//     );

//     await Promise.all(insertPromises);

//     res.status(200).json({
//       success: true,
//       count: testCasesArray.length,
//       uploadId
//     });

//   } catch (error) {
//     console.error('Error in /api/generate:', error);
//     res.status(500).json({ error: error.message });
//   }
// });

// /**
//  * GET /api/testcases
//  * Backend-safe filtering for frontend dropdowns
//  */
// router.get('/testcases', async (req, res) => {
//   try {
//     // ---- Normalize & validate query params ----
//     const rawUploadId = req.query.upload_id || null;
//     const rawModule = (req.query.module || '').trim();
//     const rawType = (req.query.type || '').trim();
//     const rawPriority = (req.query.priority || '').trim();

//     const allowedTypes = ['Positive', 'Negative'];
//     const allowedPriorities = ['High', 'Medium', 'Low'];

//     const upload_id = rawUploadId || null;
//     const moduleFilter = rawModule && !/^all/i.test(rawModule) ? rawModule : null;
//     const typeFilter = allowedTypes.includes(rawType) ? rawType : null;
//     const priorityFilter = allowedPriorities.includes(rawPriority) ? rawPriority : null;

//     let query = supabase
//       .from('generated_test_cases')
//       .select('*')
//       .order('created_at', { ascending: false });

//     if (upload_id) {
//       query = query.eq('upload_id', upload_id);
//     } else {
//       const { data: recentUpload } = await supabase
//         .from('document_uploads')
//         .select('id')
//         .order('created_at', { ascending: false })
//         .limit(1)
//         .single();

//       if (recentUpload) {
//         query = query.eq('upload_id', recentUpload.id);
//       }
//     }

//     if (moduleFilter) query = query.eq('module_name', moduleFilter);
//     if (typeFilter) query = query.eq('test_type', typeFilter);
//     if (priorityFilter) query = query.eq('priority', priorityFilter);

//     const { data, error } = await query;
//     if (error) throw error;

//     res.status(200).json({
//       success: true,
//       count: data.length,
//       filters: {
//         upload_id,
//         module: moduleFilter,
//         type: typeFilter,
//         priority: priorityFilter
//       },
//       data
//     });

//   } catch (error) {
//     console.error('Error in /api/testcases:', error);
//     res.status(500).json({ error: error.message });
//   }
// });

// /**
//  * GET /api/history
//  */
// router.get('/history', async (req, res) => {
//   const { data, error } = await supabase
//     .from('document_uploads')
//     .select('*')
//     .order('created_at', { ascending: false });

//   if (error) {
//     return res.status(500).json({ error: error.message });
//   }

//   res.json({ success: true, data });
// });

// /**
//  * DELETE /api/history/:id
//  */
// router.delete('/history/:id', async (req, res) => {
//   const { id } = req.params;

//   const { error } = await supabase
//     .from('document_uploads')
//     .delete()
//     .eq('id', id);

//   if (error) {
//     return res.status(500).json({ error: error.message });
//   }

//   res.json({ success: true });
// });

// module.exports = router;

// final at 19/12 12.36

const express = require('express');
const router = express.Router();
const multer = require('multer');

const { upload, extractTextFromFile } = require('../controllers/fileController');
const { indexDocument, generateTestCases } = require('../services/aiService');
const supabase = require('../config/supabaseClient');

/* --------------------------------------------------
   🔹 Test Case ID Helpers
-------------------------------------------------- */

function getModuleCode(moduleName) {
  if (!moduleName) return 'GEN';

  return moduleName
    .split('&')[0]
    .split(' ')
    .filter(Boolean)
    .map(word => word[0].toUpperCase())
    .join('')
    .slice(0, 4);
}

function sanitizeTitle(title) {
  if (!title) return 'Untitled';

  return title
    .replace(/[^a-zA-Z0-9 ]/g, '')
    .split(' ')
    .slice(0, 6)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join('_');
}

function generateTestCaseId(testCase, index) {
  const moduleCode = getModuleCode(testCase.module);
  const seq = String(index + 1).padStart(3, '0');
  const type = testCase.type;
  const shortTitle = sanitizeTitle(testCase.title);

  return `TC_${moduleCode}_${seq}_${type}_${shortTitle}`;
}

/* --------------------------------------------------
   POST /api/generate  (RAG)
-------------------------------------------------- */

router.post('/generate', (req, res, next) => {
  console.log('Request Content-Type:', req.headers['content-type']);
  console.log('Request method:', req.method);

  if (!req.headers['content-type']?.includes('multipart/form-data')) {
    return res.status(400).json({ error: 'Invalid Content-Type' });
  }

  upload.single('document')(req, res, err => {
    if (err instanceof multer.MulterError || err) {
      return res.status(400).json({ error: err.message });
    }
    next();
  });
}, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    /* 1️⃣ Create upload record */
    const { data: uploadData, error: uploadError } = await supabase
      .from('document_uploads')
      .insert({ filename: req.file.originalname })
      .select()
      .single();

    if (uploadError) throw uploadError;
    const uploadId = uploadData.id;

    /* 2️⃣ Extract text */
    const requirementText = await extractTextFromFile(
      req.file.buffer,
      req.file.mimetype
    );

    if (!requirementText.trim()) {
      return res.status(400).json({ error: 'No readable text found in PDF' });
    }

    /* 3️⃣ RAG indexing */
    await indexDocument(requirementText, uploadId);

    /* 4️⃣ RAG generation */
    const testCasesArray = await generateTestCases({ uploadId });
    if (!Array.isArray(testCasesArray)) {
      throw new Error('AI returned invalid format');
    }

    /* 5️⃣ Insert test cases with Test Case ID */
    // const insertPromises = testCasesArray.map((tc, index) =>
    //   supabase.from('generated_test_cases').insert({
    //     test_case_id: generateTestCaseId(tc, index),
    //     module_name: tc.module || 'Unknown',
    //     requirement_id: tc.requirement_mapping || 'N/A',
    //     test_type: tc.type || 'Positive',
    //     priority: tc.priority || 'Medium',
    //     upload_id: uploadId,
    //     test_case_json: {
    //       title: tc.title,
    //       steps: tc.steps || [],
    //       expected_result: tc.expected_result
    //     }
    //   })
    // );

    //update at 19/12 00.48
    const insertPromises = testCasesArray.map((tc, index) => {
  const testCaseId = generateTestCaseId(tc, index);

  return supabase.from('generated_test_cases').insert({
    test_case_id: testCaseId,
    module_name: tc.module || 'Unknown',
    requirement_id: tc.requirement_mapping || 'N/A',
    test_type: tc.type || 'Positive',
    priority: tc.priority || 'Medium',
    upload_id: uploadId,
    test_case_json: {
      title: testCaseId,          // ✅ frontend reads this
      steps: tc.steps || [],
      expected_result: tc.expected_result
    }
  });
});


    await Promise.all(insertPromises);

    res.status(200).json({
      success: true,
      count: testCasesArray.length,
      uploadId
    });

  } catch (error) {
    console.error('Error in /api/generate:', error);
    res.status(500).json({ error: error.message });
  }
});

/* --------------------------------------------------
   GET /api/testcases
-------------------------------------------------- */

router.get('/testcases', async (req, res) => {
  try {
    const allowedTypes = ['Positive', 'Negative'];
    const allowedPriorities = ['High', 'Medium', 'Low'];

    const upload_id = req.query.upload_id || null;
    const moduleFilter = req.query.module && !/^all/i.test(req.query.module)
      ? req.query.module
      : null;

    const typeFilter = allowedTypes.includes(req.query.type)
      ? req.query.type
      : null;

    const priorityFilter = allowedPriorities.includes(req.query.priority)
      ? req.query.priority
      : null;

    let query = supabase
      .from('generated_test_cases')
      .select('*')
      .order('created_at', { ascending: false });

    if (upload_id) {
      query = query.eq('upload_id', upload_id);
    } else {
      const { data: recent } = await supabase
        .from('document_uploads')
        .select('id')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (recent) query = query.eq('upload_id', recent.id);
    }

    if (moduleFilter) query = query.eq('module_name', moduleFilter);
    if (typeFilter) query = query.eq('test_type', typeFilter);
    if (priorityFilter) query = query.eq('priority', priorityFilter);

    const { data, error } = await query;
    if (error) throw error;

    res.json({ success: true, count: data.length, data });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* --------------------------------------------------
   History APIs
-------------------------------------------------- */

router.get('/history', async (_, res) => {
  const { data, error } = await supabase
    .from('document_uploads')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true, data });
});

router.delete('/history/:id', async (req, res) => {
  const { error } = await supabase
    .from('document_uploads')
    .delete()
    .eq('id', req.params.id);

  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

module.exports = router;

/* --------------------------------------------------
   GET /api/export-csv
-------------------------------------------------- */

router.get('/export-csv', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('generated_test_cases')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    if (!data || data.length === 0) {
      return res.status(404).json({ error: 'No test cases found' });
    }

    const headers = [
      'Test Case ID',
      'Module',
      'Title',
      'Type',
      'Priority',
      'Steps',
      'Expected Result'
    ];

    const escapeCsv = (value = '') => {
      const str = String(value);
      return str.includes(',') || str.includes('\n') || str.includes('"')
        ? `"${str.replace(/"/g, '""')}"`
        : str;
    };

    const rows = [headers.map(escapeCsv).join(',')];

    for (const tc of data) {
      const json = tc.test_case_json || {};

      const steps = Array.isArray(json.steps)
        ? json.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')
        : '';

      rows.push([
        tc.test_case_id || '',
        tc.module_name || '',
        json.title || '',
        tc.test_type || '',
        tc.priority || '',
        steps,
        json.expected_result || ''
      ].map(escapeCsv).join(','));
    }

    const csv = rows.join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="test_cases_${Date.now()}.csv"`
    );

    res.status(200).send(csv);

  } catch (err) {
    console.error('CSV export failed:', err);
    res.status(500).json({ error: 'Failed to export CSV' });
  }
});
