const OLLAMA_URL = 'http://localhost:11434';

const EMBEDDING_MODEL = 'nomic-embed-text';

export async function generateEmbeddings(texts) {
	const response = await fetch(`${OLLAMA_URL}/api/embed`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({
			model: EMBEDDING_MODEL,
			input: texts,
		}),
	});

	if (!response.ok) {
		throw new Error(`Embedding error: ${response.status}`);
	}

	const data = await response.json();

	return data.embeddings;
}
