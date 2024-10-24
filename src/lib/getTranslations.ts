import path from 'path';
import fs from 'fs';

export async function getTranslations(locale:any, namespace = 'common') {
  const filePath = path.join(process.cwd(), 'public', 'locales', locale, `${namespace}.json`);
  const fileContents = await fs.promises.readFile(filePath, 'utf-8');
  return JSON.parse(fileContents);
}
