import fs from 'node:fs/promises';
import path from 'node:path';

const DATA_DIR = path.resolve('data');

export async function loadDocuments() {
	const files = await fs.readdir(DATA_DIR);

	const documents = [];

	for (const filename of files) {
		const extension = path.extname(filename);

		if (!['.txt', '.md'].includes(extension)) {
			continue;
		}

		const filePath = path.join(DATA_DIR, filename);
		const content = await fs.readFile(filePath, 'utf-8');

		documents.push({
			id: filename,
			content,
			metadata: {
				source: filename,
			},
		});
	}

	return documents;
}
