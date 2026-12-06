#!/bin/bash

set -eu

zstd_version=v1.6.0
emsdk_version=7.0.2

rm -rf ./zstd
git clone --depth 1 --branch "$zstd_version" https://github.com/meta/zstd.git zstd

(
  cd zstd/build/single_file_libs
  bash ./create_single_file_library.sh
  cp zstd.c ../../../zstd.c
)

exports=_ZSTD_isError,_ZSTD_getFrameContentSize,_ZSTD_decompress,_ZSTD_compress
exports=$exports,_ZSTD_compress_usingDict,_ZSTD_decompress_usingDict,_ZSTD_compressBound
exports=$exports,_malloc,_free,_ZSTD_createCCtx,_ZSTD_createDCtx,_ZSTD_freeCCtx,_ZSTD_freeDCtx

docker run --rm -v "$PWD:/src" -u "$(id -u):$(id -g)" "emscripten/emsdk:$emsdk_version" \
  emcc zstd.c -flto -Oz -o zstd.js \
  -s MODULARIZE=1 -s EXPORT_NAME=createZstdModule -s ENVIRONMENT=web,worker \
  -s INCOMING_MODULE_JS_API=wasmBinary -s EXPORTED_RUNTIME_METHODS=HEAP8,HEAPU8 \
  -s EXPORTED_FUNCTIONS="$exports" -s FILESYSTEM=0 -s ALLOW_MEMORY_GROWTH=1

node tools/wasm.js
