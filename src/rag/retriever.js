import { generateEmbeddings } from './embeddings.js';
import { getRecords } from './vectorStore.js';
import { cosineSimilarity } from '../../utils/similarity.js';

export async function retrieveDocuments(question, topK = 4) {
	const [questionEmbedding] = await generateEmbeddings([question]);

	const records = getRecords();

	const results = records.map((record) => ({
		...record,
		score: cosineSimilarity(questionEmbedding, record.embedding),
	}));

	results.sort((a, b) => b.score - a.score);

	return results.slice(0, topK);
}
