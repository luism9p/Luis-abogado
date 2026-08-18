// optimize-images.js
// Recomprime y convierte a WebP todas las imágenes .png/.jpg/.jpeg de assets/.
// Redimensiona de forma inteligente según el ancho original:
//   > 1200px  -> 1200px  (imágenes grandes: fotos de abogado, fondos)
//   > 800px   -> 800px   (imágenes medianas: tarjetas de servicio)
//   <= 800px  -> sin cambio de tamaño (solo recomprime)
// Nunca agranda una imagen (withoutEnlargement).
// Para las imágenes "expertise-*" también genera una variante -400w.webp
// para usar en srcset y evitar que el celular baje la versión de escritorio.
//
// Instalación:
//   npm install sharp
// Ejecución:
//   node optimize-images.js

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const ASSETS_DIR = path.join(__dirname, 'assets');
const QUALITY = 80;
const LARGE_MAX = 1200;
const MEDIUM_MAX = 800;
const THUMB_WIDTH = 400;

function targetWidth(originalWidth) {
  if (originalWidth > LARGE_MAX) return LARGE_MAX;
  if (originalWidth > MEDIUM_MAX) return MEDIUM_MAX;
  return originalWidth;
}

async function optimizeImages() {
  const files = fs
    .readdirSync(ASSETS_DIR)
    .filter((f) => /\.(png|jpe?g)$/i.test(f));

  if (files.length === 0) {
    console.log('No se encontraron archivos .png/.jpg/.jpeg en assets/.');
    return;
  }

  for (const file of files) {
    const inputPath = path.join(ASSETS_DIR, file);
    const baseName = path.basename(file, path.extname(file));
    const metadata = await sharp(inputPath).metadata();
    const width = targetWidth(metadata.width);

    const outputPath = path.join(ASSETS_DIR, `${baseName}.webp`);
    await sharp(inputPath)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toFile(outputPath);

    const beforeKB = (fs.statSync(inputPath).size / 1024).toFixed(0);
    const afterKB = (fs.statSync(outputPath).size / 1024).toFixed(0);
    console.log(`OK  ${file} (${metadata.width}px, ${beforeKB}KB) -> ${baseName}.webp (${width}px, ${afterKB}KB)`);

    // Variante móvil pequeña para las tarjetas de "Areas de Especialidad"
    if (baseName.startsWith('expertise-')) {
      const smallPath = path.join(ASSETS_DIR, `${baseName}-${THUMB_WIDTH}w.webp`);
      await sharp(inputPath)
        .resize({ width: THUMB_WIDTH, withoutEnlargement: true })
        .webp({ quality: QUALITY })
        .toFile(smallPath);
      const smallKB = (fs.statSync(smallPath).size / 1024).toFixed(0);
      console.log(`    -> ${baseName}-${THUMB_WIDTH}w.webp (${THUMB_WIDTH}px, ${smallKB}KB)`);
    }

    // Elimina el original: ya quedó reemplazado por el .webp optimizado.
    fs.unlinkSync(inputPath);
  }

  console.log(`\nListo: ${files.length} imagen(es) optimizada(s) y convertida(s) a WebP.`);
}

optimizeImages().catch((err) => {
  console.error('Error al optimizar imágenes:', err);
  process.exit(1);
});
