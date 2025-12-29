// 

//new

const { ChromaClient } = require('chromadb');

const client = new ChromaClient({
  // Explicitly disable default embedding function
  // because we provide embeddings ourselves
  embeddingFunction: null
});

async function getCollection() {
  return await client.getOrCreateCollection({
    name: 'requirement_documents',
    embeddingFunction: null
  });
}

module.exports = { getCollection };
