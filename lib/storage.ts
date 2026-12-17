import { promises as fs } from 'node:fs';
import path from 'node:path';
import type { InteractiveManual } from './schemas';

const SAFE_ID_RE = /^[a-z0-9-]+__[a-z0-9-]+$/;

export function getInteractiveDir(): string {
  return path.resolve(/*turbopackIgnore: true*/ process.cwd(), 'PDF INTERACTIVOS');
}

export function getPdfDir(): string {
  return path.resolve(/*turbopackIgnore: true*/ process.cwd(), 'PDF');
}

function slugPart(value: string): string {
  return (
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'item'
  );
}

export function buildManualId(brand: string, fileName: string): string {
  const base = path.basename(fileName, path.extname(fileName));
  return `${slugPart(brand)}__${slugPart(base)}`;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function extractHtmlMetadata(html: string, fallbackTitle: string): {
  title: string;
  description: string;
  searchableText: string;
} {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const rawTitle = titleMatch ? decodeHtmlEntities(titleMatch[1].trim()) : '';
  const title = rawTitle || fallbackTitle;

  const metaDescMatch =
    html.match(/<meta\s+name=["']description["']\s+content=["']([^"']+)["']/i) ??
    html.match(/<meta\s+name=["']manual-models["']\s+content=["']([^"']+)["']/i);
  const description = metaDescMatch ? decodeHtmlEntities(metaDescMatch[1].trim()) : '';

  const noStyles = html.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ');
  const plain = decodeHtmlEntities(noStyles.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

  return { title, description, searchableText: plain };
}

async function findMatchingPdfPath(brand: string, htmlFileName: string): Promise<string | null> {
  const pdfRoot = getPdfDir();
  const baseName = `${path.basename(htmlFileName, path.extname(htmlFileName))}.pdf`;

  const candidates = [
    path.join(/*turbopackIgnore: true*/ pdfRoot, brand, baseName),
    path.join(/*turbopackIgnore: true*/ pdfRoot, baseName),
  ];

  for (const candidate of candidates) {
    try {
      const stat = await fs.stat(candidate);
      if (stat.isFile()) return candidate;
    } catch {
      // Continue checking next candidate
    }
  }
  return null;
}

interface DiscoveredEntry {
  manual: InteractiveManual;
  htmlPath: string;
  pdfPath: string | null;
  searchableText: string;
}

async function scanInteractiveCatalog(): Promise<DiscoveredEntry[]> {
  const rootDir = getInteractiveDir();
  await fs.mkdir(rootDir, { recursive: true });

  const brandEntries = await fs.readdir(/*turbopackIgnore: true*/ rootDir, {
    withFileTypes: true,
  });

  const brandDirs = brandEntries
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, 'es'));

  const discovered: DiscoveredEntry[] = [];

  for (const brand of brandDirs) {
    const brandDirPath = path.join(/*turbopackIgnore: true*/ rootDir, brand);
    const files = await fs.readdir(/*turbopackIgnore: true*/ brandDirPath, {
      withFileTypes: true,
    });

    const htmlFiles = files.filter(
      (f) => f.isFile() && f.name.toLowerCase().endsWith('.html')
    );

    const parsedFiles = await Promise.all(
      htmlFiles.map(async (file) => {
        const htmlPath = path.join(/*turbopackIgnore: true*/ brandDirPath, file.name);
        const [stat, html, pdfPath] = await Promise.all([
          fs.stat(htmlPath),
          fs.readFile(htmlPath, 'utf-8'),
          findMatchingPdfPath(brand, file.name),
        ]);

        const fallbackTitle = path
          .basename(file.name, path.extname(file.name))
          .replace(/[-_]+/g, ' ');
        const meta = extractHtmlMetadata(html, fallbackTitle);

        const manual: InteractiveManual = {
          id: buildManualId(brand, file.name),
          brand,
          title: meta.title,
          description: meta.description,
          fileName: file.name,
          fileSize: stat.size,
          updatedAt: stat.mtime.toISOString(),
          pdfFileName: pdfPath ? path.basename(pdfPath) : null,
        };

        return {
          manual,
          htmlPath,
          pdfPath,
          searchableText: `${brand.toLowerCase()} ${meta.title.toLowerCase()} ${file.name.toLowerCase()} ${meta.searchableText}`,
        };
      })
    );

    discovered.push(...parsedFiles);
  }

  return discovered.sort((a, b) => {
    const brandCmp = a.manual.brand.localeCompare(b.manual.brand, 'es');
    return brandCmp !== 0
      ? brandCmp
      : a.manual.title.localeCompare(b.manual.title, 'es');
  });
}

export async function listInteractiveCatalog(options?: {
  query?: string;
  brand?: string;
}): Promise<{ manuals: InteractiveManual[]; brands: string[] }> {
  const entries = await scanInteractiveCatalog();
  const brands = Array.from(new Set(entries.map((e) => e.manual.brand))).sort((a, b) =>
    a.localeCompare(b, 'es')
  );

  const brandFilter = options?.brand?.trim() ?? '';
  const query = options?.query?.trim().toLowerCase() ?? '';

  const filtered = entries.filter((entry) => {
    if (brandFilter && entry.manual.brand !== brandFilter) return false;
    if (query && !entry.searchableText.includes(query)) return false;
    return true;
  });

  return {
    manuals: filtered.map((e) => e.manual),
    brands,
  };
}

export async function getInteractiveEntryById(id: string): Promise<DiscoveredEntry | null> {
  if (!SAFE_ID_RE.test(id)) return null;
  const entries = await scanInteractiveCatalog();
  return entries.find((e) => e.manual.id === id) ?? null;
}
