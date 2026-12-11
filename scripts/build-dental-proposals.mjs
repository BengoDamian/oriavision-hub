import { personalize } from './dental-prospects/personalize.mjs';
import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { normalizeDemoMetadataLengths } from './demo-rsc-metadata.mjs';

const templateSlug = 'clinica-dental-original';
const templateRoot = join('public', 'demos', templateSlug);
const clinics = [
  ['dentar-devoto', 'Dentar Odontología'],
  ['andrade-facal', 'Andrade & Facal'],
  ['altum-dental', 'Altum Dental'],
  ['croid', 'CROID'],
  ['dental-caballito', 'Dental Caballito'],
];

async function renderDirectory(source, destination, slug, clinic, profile) {
  await mkdir(destination, { recursive: true });
  for (const entry of await readdir(source, { withFileTypes: true })) {
    const input = join(source, entry.name);
    const output = join(destination, entry.name);
    if (entry.isDirectory()) {
      await renderDirectory(input, output, slug, clinic, profile);
      continue;
    }
    const extension = extname(input);
    if (!['.html', '.js', '.css'].includes(extension)) {
      await copyFile(input, output);
      continue;
    }
    // The static pages and their hydration bundles must agree on names and routes.
    const original = await readFile(input, 'utf8');
    let copy = original.replaceAll(templateSlug, slug).replaceAll('Clínica Dental', clinic);
    if (profile) copy = personalize(copy, extension, profile);
    await writeFile(output, extension === '.html' ? normalizeDemoMetadataLengths(copy) : copy);
  }
}

for (const [slug, clinic] of clinics) {
  await renderDirectory(templateRoot, join('out', 'demos', slug), slug, clinic);
}

const profiles = JSON.parse(await readFile('scripts/dental-prospects/consultorios.json', 'utf8'));
for (const profile of profiles) {
  const destination = join('out', 'demos', profile.slug);
  await renderDirectory(templateRoot, destination, profile.slug, profile.name, profile);
  if (profile.logo) {
    await copyFile(join('scripts', 'dental-prospects', profile.logo), join(destination, 'identidad.webp'));
  }
}
