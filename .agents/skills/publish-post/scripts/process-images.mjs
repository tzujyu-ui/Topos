#!/usr/bin/env node
/**
 * process-images.mjs
 * Compresses and resizes post photos to <= maxWidth (default 1200px) sRGB
 * progressive JPEGs with EXIF orientation baked in and metadata/GPS stripped.
 * Supports HEIC/HEIF via `heif-convert` (auto-installing `libheif-examples` if needed).
 *
 * Usage:
 *   node process-images.mjs --in <dir_or_file> [--in <more>...] --out <output_dir> [--max-width 1200] [--quality 82]
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const IMAGE_EXTS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.avif',
  '.tif',
  '.tiff',
  '.heic',
  '.heif',
]);
const HEIF_EXTS = new Set(['.heic', '.heif']);

function parseArgs(argv) {
  const inputs = [];
  let outDir = null;
  let maxWidth = 1200;
  let quality = 82;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--in' && i + 1 < argv.length) {
      inputs.push(argv[++i]);
    } else if (arg === '--out' && i + 1 < argv.length) {
      outDir = argv[++i];
    } else if (arg === '--max-width' && i + 1 < argv.length) {
      maxWidth = Number.parseInt(argv[++i], 10);
    } else if (arg === '--quality' && i + 1 < argv.length) {
      quality = Number.parseInt(argv[++i], 10);
    } else if (arg === '--help' || arg === '-h') {
      console.error(
        'Usage: node process-images.mjs --in <dir_or_file> [--in ...] --out <dir> [--max-width 1200] [--quality 82]'
      );
      process.exit(0);
    } else {
      throw new Error(`Unknown or incomplete argument: ${arg}`);
    }
  }

  if (inputs.length === 0 || !outDir) {
    throw new Error('Required arguments: --in <input_dir_or_file> and --out <output_dir>');
  }
  if (!Number.isInteger(maxWidth) || maxWidth <= 0) {
    throw new Error(`Invalid --max-width: ${maxWidth}`);
  }
  if (!Number.isInteger(quality) || quality < 1 || quality > 100) {
    throw new Error(`Invalid --quality: ${quality}`);
  }

  return { inputs, outDir: path.resolve(outDir), maxWidth, quality };
}

function loadSharp() {
  const require = createRequire(import.meta.url);
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.resolve(scriptDir, '../../../../node_modules/sharp'),
    path.resolve(process.cwd(), 'node_modules/sharp'),
    '/home/antigravity/Topos/node_modules/sharp',
    '/home/antigravity/tzujyu-ui/Topos/node_modules/sharp',
    'sharp',
  ];

  for (const candidate of candidates) {
    try {
      const mod = require(candidate);
      return mod.default ?? mod;
    } catch {
      // Try next candidate
    }
  }

  throw new Error(
    `Unable to resolve "sharp". Checked:\n  - ${candidates.join('\n  - ')}\nRun "npm install" inside the Topos repository first.`
  );
}

function collectImages(inputs) {
  const files = [];
  const seen = new Set();

  for (const rawInput of inputs) {
    const absPath = path.resolve(rawInput);
    if (!fs.existsSync(absPath)) {
      throw new Error(`Input path does not exist: ${absPath}`);
    }
    const stat = fs.statSync(absPath);
    if (stat.isDirectory()) {
      const entries = fs.readdirSync(absPath, { withFileTypes: true });
      for (const entry of entries) {
        if (!entry.isFile()) continue;
        const ext = path.extname(entry.name).toLowerCase();
        if (!IMAGE_EXTS.has(ext)) continue;
        const full = path.join(absPath, entry.name);
        if (!seen.has(full)) {
          seen.add(full);
          files.push(full);
        }
      }
    } else if (stat.isFile()) {
      const ext = path.extname(absPath).toLowerCase();
      if (!IMAGE_EXTS.has(ext)) {
        throw new Error(`Unsupported image extension: ${absPath}`);
      }
      if (!seen.has(absPath)) {
        seen.add(absPath);
        files.push(absPath);
      }
    }
  }

  files.sort((a, b) =>
    path.basename(a).localeCompare(path.basename(b), undefined, {
      numeric: true,
      sensitivity: 'base',
    })
  );
  return files;
}

let heifInstallAttempted = false;
function installHeifTools() {
  if (heifInstallAttempted) return;
  heifInstallAttempted = true;
  console.error(
    '[process-images] Installing libheif-examples and libheif-plugin-libde265 for HEIC support...'
  );
  execFileSync('sudo', ['apt-get', 'update'], { stdio: 'inherit' });
  execFileSync(
    'sudo',
    ['apt-get', 'install', '-y', 'libheif-examples', 'libheif-plugin-libde265'],
    { stdio: 'inherit' }
  );
}

function hasHeifConvert() {
  try {
    execFileSync('which', ['heif-convert'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

function findConvertedJpeg(subDir, target, inputPath) {
  if (fs.existsSync(target)) {
    return target;
  }
  // Multi-frame HEIC files may output converted-1.jpg, converted-2.jpg, etc.
  const generated = fs
    .readdirSync(subDir)
    .filter((f) => f.toLowerCase().endsWith('.jpg') || f.toLowerCase().endsWith('.jpeg'))
    .map((f) => path.join(subDir, f))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  if (generated.length === 0) {
    throw new Error(`heif-convert produced no JPEG output for ${inputPath}`);
  }
  return generated[0];
}

function convertHeifWithPillow(inputPath, target) {
  const py = [
    'import sys, pillow_heif',
    'from PIL import Image, ImageOps',
    'pillow_heif.register_heif_opener()',
    'im = Image.open(sys.argv[1])',
    'im = ImageOps.exif_transpose(im).convert("RGB")',
    'im.save(sys.argv[2], "JPEG", quality=95)',
  ].join('\n');
  execFileSync('python3', ['-c', py, inputPath, target], { stdio: 'pipe' });
  return target;
}

function convertHeifToTempJpeg(inputPath, tmpRoot, index) {
  const subDir = path.join(tmpRoot, `heif-${String(index).padStart(3, '0')}`);
  fs.mkdirSync(subDir, { recursive: true });
  const target = path.join(subDir, 'converted.jpg');

  if (!hasHeifConvert()) {
    installHeifTools();
  }

  try {
    execFileSync('heif-convert', ['-q', '95', inputPath, target], { stdio: 'pipe' });
    return findConvertedJpeg(subDir, target, inputPath);
  } catch (firstErr) {
    // Ubuntu 24.04 ships libheif-examples without libheif-plugin-libde265 by default
    if (!heifInstallAttempted) {
      try {
        installHeifTools();
        execFileSync('heif-convert', ['-q', '95', inputPath, target], { stdio: 'pipe' });
        return findConvertedJpeg(subDir, target, inputPath);
      } catch {
        // Fall through to pillow_heif fallback
      }
    }
    try {
      return convertHeifWithPillow(inputPath, target);
    } catch {
      throw firstErr;
    }
  }
}

function sanitizeStem(filePath) {
  const base = path.basename(filePath, path.extname(filePath));
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'photo';
}

async function main() {
  const { inputs, outDir, maxWidth, quality } = parseArgs(process.argv.slice(2));
  const sharp = loadSharp();
  const imageFiles = collectImages(inputs);

  if (imageFiles.length === 0) {
    throw new Error('No supported image files found in the provided --in path(s).');
  }

  fs.mkdirSync(outDir, { recursive: true });
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'topos-img-'));
  const results = [];

  try {
    for (let i = 0; i < imageFiles.length; i++) {
      const index = i + 1;
      const srcPath = imageFiles[i];
      const ext = path.extname(srcPath).toLowerCase();
      const srcForSharp = HEIF_EXTS.has(ext)
        ? convertHeifToTempJpeg(srcPath, tmpRoot, index)
        : srcPath;

      const prefix = String(index).padStart(2, '0');
      const stem = sanitizeStem(srcPath);
      const outPath = path.join(outDir, `${prefix}-${stem}.jpg`);

      await sharp(srcForSharp)
        .rotate() // Bake EXIF orientation into pixels; default output strips EXIF/GPS
        .toColorspace('srgb')
        .resize({ width: maxWidth, withoutEnlargement: true })
        .jpeg({ quality, mozjpeg: true, progressive: true })
        .toFile(outPath);

      const meta = await sharp(outPath).metadata();
      if (!meta.width || !meta.height) {
        throw new Error(`Failed to read metadata for output image: ${outPath}`);
      }
      if (meta.width > maxWidth) {
        throw new Error(
          `Output image width ${meta.width}px exceeds maxWidth ${maxWidth}px: ${outPath}`
        );
      }
      if (meta.exif) {
        throw new Error(`Unexpected EXIF metadata remained in output image: ${outPath}`);
      }

      const sizeKB = Math.round((fs.statSync(outPath).size / 1024) * 10) / 10;
      results.push({
        index,
        source: srcPath,
        output: outPath,
        width: meta.width,
        height: meta.height,
        sizeKB,
      });
    }
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }

  console.log(JSON.stringify(results, null, 2));
}

main().catch((err) => {
  console.error(`[process-images] Error: ${err.message}`);
  process.exit(1);
});
