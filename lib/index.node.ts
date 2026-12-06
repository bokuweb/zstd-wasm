import { initialize } from './module';

export const init = () =>
  initialize(async () => {
    const { readFile } = require('fs/promises');
    const { resolve } = require('path');
    return readFile(resolve(__dirname, './zstd.wasm'));
  });

export * from './simple/decompress';
export * from './simple/compress';

export * from './simple/decompress_using_dict';
export * from './simple/compress_using_dict';
