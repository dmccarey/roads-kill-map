async function loadImageData(src: string): Promise<ImageData> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(`Paper texture failed to load: ${src}`));
    el.src = src;
  });
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Paper texture could not be drawn.");
  ctx.drawImage(image, 0, 0);
  return ctx.getImageData(0, 0, image.width, image.height);
}

/** Seamless grey-tile overlay: white diagonals, transparent elsewhere. */
export function noDataHatch(): { image: ImageData; pixelRatio: number } {
  const pixelRatio = 2;
  const size = 16 * pixelRatio;
  const gap = 4 * pixelRatio;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("No-data hatch could not be drawn.");
  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.35 * pixelRatio;
  ctx.beginPath();
  for (let offset = -size; offset <= size * 2; offset += gap) {
    ctx.moveTo(offset, size);
    ctx.lineTo(offset + size, 0);
  }
  ctx.stroke();
  return { image: ctx.getImageData(0, 0, size, size), pixelRatio };
}

export async function loadPaperImages(): Promise<{
  paper: ImageData;
  wrinkle: ImageData;
}> {
  const [paper, wrinkle] = await Promise.all([
    loadImageData("/paper.png?v=11"),
    loadImageData("/paper-wrinkle.png?v=11"),
  ]);
  return { paper, wrinkle };
}
