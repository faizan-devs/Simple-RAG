let records = [];

export function addRecords(chunks, embeddings) {
	if (chunks.length !== embeddings.length) {
		throw new Error('Chunks and embeddings count mismatch');
	}

	const newRecords = chunks.map((chunk, index) => ({
		...chunk,
		embedding: embeddings[index],
	}));

	records.push(...newRecords);
}

export function getRecords() {
	return records;
}

export function clearRecords() {
	records = [];
}
