// Détoure une image (BiRefNet lite, licence MIT) et écrit un PNG transparent recadré.
import { pipeline } from '@huggingface/transformers';
const [src, out] = process.argv.slice(2);
const seg = await pipeline('background-removal', 'onnx-community/BiRefNet_lite-ONNX', { dtype: 'fp32' });
const r = await seg(src); const img = Array.isArray(r) ? r[0] : r;
await img.save(out);
console.log('ok', out, img.width, img.height);
