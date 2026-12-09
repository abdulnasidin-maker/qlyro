export const MAX_LOGO_FILE_SIZE = 2 * 1024 * 1024;
export const MAX_LOGO_DIMENSION = 2048;

export function detectLogoMimeType(bytes) {
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return "";
}

export function validateLogoFile(file, signature) {
  if (!file || file.size === 0) throw new Error("Choose a non-empty image file.");
  if (file.size > MAX_LOGO_FILE_SIZE) throw new Error("Logo images must be 2 MB or smaller.");

  const detectedType = detectLogoMimeType(signature);
  if (!detectedType || (file.type && file.type !== detectedType)) {
    throw new Error("Choose a valid PNG, JPEG, or WebP image.");
  }
  return detectedType;
}

export async function readLogoDataUrl(file) {
  const signature = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  validateLogoFile(file, signature);

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error("This image could not be decoded."));
      image.src = objectUrl;
    });
    if (image.naturalWidth > MAX_LOGO_DIMENSION || image.naturalHeight > MAX_LOGO_DIMENSION) {
      throw new Error("Logo images must be 2048 × 2048 pixels or smaller.");
    }
  } finally {
    URL.revokeObjectURL(objectUrl);
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("The logo image could not be read."));
    };
    reader.onerror = () => reject(new Error("The logo image could not be read."));
    reader.readAsDataURL(file);
  });
}
