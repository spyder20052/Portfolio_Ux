// Calcule une carte de profondeur (Depth Anything V2, ONNX) pour chaque image passée en argument.
import { pipeline, RawImage } from '@huggingface/transformers';
const est = await pipeline('depth-estimation', 'onnx-community/depth-anything-v2-small', { dtype: 'fp32' });
for (const src of process.argv.slice(2)) {
  const img = await RawImage.read(src);
  const { depth } = await est(img);
  const out = src.replace(/\.(jpg|png|webp)$/, '-depth.png');
  const r = await depth.resize(img.width, img.height); await r.save(out);
  console.log('ok', out, img.width, img.height);
}
