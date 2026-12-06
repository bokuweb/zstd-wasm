import { initialize } from './module';

export const init = (path?: string) =>
  initialize(async () => {
    // @ts-ignore
    const url = new URL(`./zstd.wasm`, import.meta.url).href;
    const response = await fetch(path ?? url, { credentials: 'same-origin' });
    if (!response.ok) {
      throw new Error(`Failed to load zstd.wasm: ${response.status} ${response.statusText}`);
    }
    return response.arrayBuffer();
  });

export * from './simple/decompress';
export * from './simple/compress';

export * from './simple/decompress_using_dict';
export * from './simple/compress_using_dict';
