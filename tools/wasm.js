const { readFile, writeFile } = require('node:fs/promises');
const prettier = require('prettier');

async function copyArtifacts() {
  const source = await readFile('zstd.js', 'utf8');
  // TypeScript emits the module wrapper for Node and browsers. Deno uses the same factory as ESM.
  const commonJSWrapper = source.lastIndexOf('if(typeof exports===');
  if (commonJSWrapper === -1) {
    throw new Error('Missing Emscripten module wrapper');
  }
  const factory = await prettier.format(`${source.slice(0, commonJSWrapper)}\nexport default createZstdModule;`, {
    parser: 'babel',
  });
  const wasm = await readFile('zstd.wasm');

  if (process.argv[2] !== 'deno') {
    await writeFile('lib/zstd.ts', `// @ts-nocheck\n${factory}`);
    await writeFile('lib/zstd.wasm', wasm);
  }
  await writeFile('deno/zstd.deno.js', factory);
  await writeFile('deno/zstd.wasm', wasm);
  await writeFile('deno/zstd.encoded.wasm.ts', `export const wasm = '${wasm.toString('base64')}';\n`);
}

copyArtifacts().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
