import express from 'express';

import { loadDocuments } from './rag/loader.js';
import { chunkDocuments } from './rag/chunking.js';
import { generateEmbeddings } from './rag/embeddings.js';

import { addRecords, clearRecords, getRecords } from './rag/vectorStore.js';

import { retrieveDocuments } from './rag/retriever.js';
import { generateAnswer } from './rag/generator.js';

const app = express();

app.use(express.json());

const PORT = 3000;

// Ingest documents into the vector store
async function ingestDocuments() {
	console.log('Starting document ingestion...');

	const documents = await loadDocuments();

	const chunks = chunkDocuments(documents);

	clearRecords();

	if (chunks.length === 0) {
		console.log('No documents found.');
		return 0;
	}

	const texts = chunks.map((chunk) => chunk.content);

	const embeddings = await generateEmbeddings(texts);

	addRecords(chunks, embeddings);

	console.log(`Ingested ${chunks.length} chunks`);

	return chunks.length;
}

// Health check
app.get('/health', (req, res) => {
	res.json({
		status: 'healthy',
		storedChunks: getRecords().length,
	});
});

// Re-ingest documents
app.post('/ingest', async (req, res) => {
	try {
		const count = await ingestDocuments();

		res.json({
			message: 'Ingestion completed',
			chunks: count,
		});
	} catch (error) {
		console.error(error);

		res.status(500).json({
			error: 'Document ingestion failed',
		});
	}
});

// Ask questions
app.post('/ask', async (req, res) => {
	try {
		const { question } = req.body;

		if (typeof question !== 'string' || !question.trim()) {
			return res.status(400).json({
				error: 'A valid question is required',
			});
		}

		if (getRecords().length === 0) {
			return res.status(503).json({
				error: 'No documents have been ingested',
			});
		}

		const chunks = await retrieveDocuments(question.trim(), 4);

		const answer = await generateAnswer(question.trim(), chunks);

		res.json({
			question,
			answer,
			sources: chunks.map((chunk) => ({
				source: chunk.metadata.source,
				chunkIndex: chunk.metadata.chunkIndex,
				score: Number(chunk.score.toFixed(4)),
				content: chunk.content,
			})),
		});
	} catch (error) {
		console.error(error);

		res.status(500).json({
			error: 'Failed to generate answer',
		});
	}
});

// Start server after initial ingestion
async function startServer() {
	try {
		await ingestDocuments();

		app.listen(PORT, () => {
			console.log(`Server running at http://localhost:${PORT}`);
		});
	} catch (error) {
		console.error('Startup failed:', error);
		process.exit(1);
	}
}

startServer();
