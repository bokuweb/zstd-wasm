export interface ZstdModule {
  HEAP8: Int8Array;
  HEAPU8: Uint8Array;
  _malloc(size: number): number;
  _free(ptr: number, ignoredSize?: number): void;
  _ZSTD_isError(code: number): number;
  _ZSTD_compressBound(size: number): number;
  _ZSTD_getFrameContentSize(src: number, size: number): bigint;
  _ZSTD_createCCtx(): number;
  _ZSTD_freeCCtx(ctx: number): number;
  _ZSTD_createDCtx(): number;
  _ZSTD_freeDCtx(ctx: number): number;
  _ZSTD_compress(dst: number, capacity: number, src: number, size: number, level: number): number;
  _ZSTD_decompress(dst: number, capacity: number, src: number, size: number): number;
  _ZSTD_compress_usingDict(
    ctx: number,
    dst: number,
    capacity: number,
    src: number,
    size: number,
    dict: number,
    dictSize: number,
    level: number,
  ): number;
  _ZSTD_decompress_usingDict(
    ctx: number,
    dst: number,
    capacity: number,
    src: number,
    size: number,
    dict: number,
    dictSize: number,
  ): number;
}
