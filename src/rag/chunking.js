export function chunkText(text, chunkSize = 180, overlap = 30) {
	const words = text.split(/\s+/).filter(Boolean);

	const chunks = [];

	let start = 0;

	while (start < words.length) {
		const end = Math.min(start + chunkSize, words.length);

		const chunk = words.slice(start, end).join(' ');

		chunks.push(chunk);

		if (end === words.length) {
			break;
		}

		start = end - overlap;
	}

	return chunks;
}

export function chunkDocuments(documents) {
	const chunks = [];

	for (const document of documents) {
		const textChunks = chunkText(document.content);

		textChunks.forEach((content, index) => {
			chunks.push({
				id: `${document.id}-${index}`,
				content,
				metadata: {
					...document.metadata,
					chunkIndex: index,
				},
			});
		});
	}

	return chunks;
}
