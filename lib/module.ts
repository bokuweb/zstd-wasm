import createZstdModule from './zstd';
import type { ZstdModule } from './wasm-module';

export let Module: ZstdModule;
let initialization: Promise<void> | undefined;

export const initialize = (loadBinary: () => Promise<ArrayBuffer | Uint8Array>): Promise<void> => {
  initialization ??= loadBinary()
    .then((wasmBinary) => createZstdModule({ wasmBinary }))
    .then((module) => {
      Module = module as ZstdModule;
    })
    .catch((error) => {
      initialization = undefined;
      throw error;
    });
  return initialization;
};
