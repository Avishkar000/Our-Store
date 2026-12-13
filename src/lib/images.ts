// Client-side image helpers. Images are resized in the browser and stored as JPEG data URLs,
// so they can live in Postgres and work on serverless hosts (Netlify) without file storage.

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("This image could not be read. Try a JPG or PNG file."));
    img.src = src;
  });
}

export async function resizeImage(source: File | string, maxSize: number, quality = 0.8) {
  const isFile = typeof source !== "string";
  const src = isFile ? URL.createObjectURL(source) : source;
  try {
    const img = await loadImage(src);
    const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Your browser could not process this image.");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", quality);
  } finally {
    if (isFile) URL.revokeObjectURL(src);
  }
}
