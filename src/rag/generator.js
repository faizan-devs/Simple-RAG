const OLLAMA_URL = 'http://localhost:11434';

const CHAT_MODEL = 'llama3.2';

export async function generateAnswer(question, chunks) {
	const context = chunks
		.map((chunk, index) => {
			return `[${index + 1}] Source: ${
				chunk.metadata.source
			}\n${chunk.content}`;
		})
		.join('\n\n');

	const prompt = `
You are a document question-answering assistant.

Answer the user's question using only the supplied context.

Rules:
1. Do not invent facts.
2. If the answer is not in the context, say you don't know.
3. Cite the relevant source using [1], [2], etc.
4. Be clear and concise.

CONTEXT:
${context}

QUESTION:
${question}

ANSWER:
`;

	const response = await fetch(`${OLLAMA_URL}/api/chat`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({
			model: CHAT_MODEL,
			messages: [
				{
					role: 'user',
					content: prompt,
				},
			],
			stream: false,
		}),
	});

	if (!response.ok) {
		throw new Error(`Generation error: ${response.status}`);
	}

	const data = await response.json();

	return data.message.content;
}
