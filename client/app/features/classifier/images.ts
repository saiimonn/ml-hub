export function crop(source: ImageBitmap | HTMLVideoElement) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 224;
  const width =
    source instanceof HTMLVideoElement ? source.videoWidth : source.width;
  const height =
    source instanceof HTMLVideoElement ? source.videoHeight : source.height;
  if (!width || !height) throw new Error("No image");
  const size = Math.min(width, height);
  canvas
    .getContext("2d")!
    .drawImage(
      source,
      (width - size) / 2,
      (height - size) / 2,
      size,
      size,
      0,
      0,
      224,
      224,
    );
  return canvas;
}

export function snapshot(source: ImageBitmap | HTMLVideoElement) {
  return crop(source).toDataURL("image/jpeg", 0.92);
}

export async function readPhoto(file: File) {
  const bitmap = await createImageBitmap(file);
  try {
    return snapshot(bitmap);
  } finally {
    bitmap.close();
  }
}
