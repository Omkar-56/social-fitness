import { fileURLToPath } from 'node:url'

export const modelName = 'Xenova/all-MiniLM-L6-v2'
let pending

// Only the model weights are downloaded. No answers are sent to Hugging Face.
async function load() {
  const { pipeline, env } = await import('@huggingface/transformers')
  env.cacheDir = fileURLToPath(new URL('../.models/', import.meta.url))
  return pipeline('feature-extraction', modelName, {
    dtype: 'q8', device: 'cpu',
    session_options: { intraOpNumThreads: 2 }
  })
}

export async function embed(strings) {
  pending ??= load().catch(err => { pending = null; throw err })
  const extractor = await pending
  const vectors = await extractor(strings, { pooling: 'mean', normalize: true })
  return vectors.tolist()
}

if (process.argv.includes('--warm')) {
  const [vector] = await embed(['Gentle movement for a beginner'])
  console.log(modelName, vector.length, 'dimensions')
}
