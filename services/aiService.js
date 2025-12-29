// const { GoogleGenerativeAI } = require('@google/generative-ai');

// // Initialize Google Gemini API client
// const apiKey = process.env.GEMINI_API_KEY;

// if (!apiKey) {
//   throw new Error('Missing GEMINI_API_KEY environment variable. Please set it in your .env file');
// }

// const genAI = new GoogleGenerativeAI(apiKey);

// // Select the gemini-1.5-flash model
// const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

// /**
//  * Generates test cases from requirement text using Google Gemini AI
//  * @param {string} requirementText - The requirement document text
//  * @returns {Promise<Object>} - JSON object containing array of test cases
//  */

// async function generateTestCases(requirementText) {
//   try {
//     const systemPrompt = 'You are a QA Lead. Analyze the following Requirement Document. Generate detailed test cases covering Positive and Negative scenarios. Use Boundary Value Analysis where applicable. Output MUST be a pure JSON array (no markdown) where each object has: { "module": "string", "requirement_mapping": "string", "title": "string", "type": "Positive/Negative", "priority": "High/Medium/Low", "steps": ["step 1", "step 2"], "expected_result": "string" }.';

//     const prompt = `${systemPrompt}\n\nRequirement Document:\n${requirementText}`;

//     const result = await model.generateContent(prompt);
//     const response = await result.response;
//     const text = response.text();

//     // Parse the JSON response
//     // Remove any markdown code blocks if present
//     let jsonText = text.trim();
//     if (jsonText.startsWith('```json')) {
//       jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
//     } else if (jsonText.startsWith('```')) {
//       jsonText = jsonText.replace(/```\n?/g, '');
//     }

//     const testCases = JSON.parse(jsonText);

//     return testCases;
//   } catch (error) {
//     throw new Error(`Error generating test cases: ${error.message}`);
//   }
// }

// module.exports = {
//   generateTestCases
// };




//NEW

const { GoogleGenerativeAI } = require('@google/generative-ai');
const { chunkText } = require('./textUtils');
const { embedText } = require('./embeddingService');
const { getCollection } = require('./vectorStore');

// Gemini setup
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  throw new Error('Missing GEMINI_API_KEY in .env');
}

const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

/**
 * STEP 4: Index document into ChromaDB
 */
async function indexDocument(text, uploadId) {
  const collection = await getCollection();
  const chunks = chunkText(text);

  console.log(`Indexing ${chunks.length} chunks for uploadId=${uploadId}`);

  for (let i = 0; i < chunks.length; i++) {
    const embedding = await embedText(chunks[i]);

    await collection.add({
      ids: [`${uploadId}_${i}`],
      documents: [chunks[i]],
      embeddings: [embedding],
      metadatas: [{ uploadId }]
    });
  }
}

/**
 * STEP 5: Retrieve relevant chunks
 */
async function retrieveRelevantContext(query, uploadId) {
  const collection = await getCollection();
  const queryEmbedding = await embedText(query);

  const results = await collection.query({
    queryEmbeddings: [queryEmbedding],
    nResults: 5,
    where: { uploadId }
  });

  return results.documents.flat().join('\n');
}

/**
 * STEP 6: RAG-based test case generation
 */
async function generateTestCases({ uploadId }) {
  try {
    const context = await retrieveRelevantContext(
      'Generate positive and negative test cases with varied priority',

      uploadId
    );

    const systemPrompt = `
You are a QA Lead.

STRICT INSTRUCTIONS:
1. Generate ONLY "Positive" and "Negative" test cases.
   ❌ Do NOT use Functional, Non-Functional, Performance, Security, etc.

2. Assign priority STRICTLY as one of:
   - High
   - Medium
   - Low

3. Ensure ALL priorities appear in the output.
   ❌ Do NOT omit Low priority test cases.

4. Use Boundary Value Analysis where applicable.

OUTPUT RULES:
- Output MUST be a pure JSON array
- NO markdown
- NO explanations
- NO extra fields

Each object MUST strictly follow this schema:
{
  "module": "string",
  "requirement_mapping": "string",
  "title": "string",
  "type": "Positive | Negative",
  "priority": "High | Medium | Low",
  "steps": ["step 1", "step 2"],
  "expected_result": "string"
}
`;

    const prompt = `${systemPrompt}\n\nContext:\n${context}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    const clean = text.replace(/```json|```/g, '').trim();
    return JSON.parse(clean);
  } catch (error) {
    throw new Error(`RAG test case generation failed: ${error.message}`);
  }
}

module.exports = {
  indexDocument,
  generateTestCases
};
