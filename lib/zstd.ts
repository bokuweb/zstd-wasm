// @ts-nocheck
var createZstdModule = (() => {
  var _scriptName = globalThis.document?.currentScript?.src;
  return async function (moduleArg = {}) {
    var Module = moduleArg;
    var ENVIRONMENT_IS_WEB = !!globalThis.window;
    var ENVIRONMENT_IS_WORKER = !!globalThis.WorkerGlobalScope;
    globalThis.process?.versions?.node && globalThis.process;
    var quit_ = (status, toThrow) => {
      throw toThrow;
    };
    if (ENVIRONMENT_IS_WORKER) _scriptName = self.location.href;
    var scriptDirectory = "";
    function locateFile(path) {
      return scriptDirectory + path;
    }
    var readAsync, readBinary;
    if (ENVIRONMENT_IS_WEB || ENVIRONMENT_IS_WORKER) {
      try {
        scriptDirectory = new URL(".", _scriptName).href;
      } catch {}
      if (ENVIRONMENT_IS_WORKER)
        readBinary = (url) => {
          var xhr = new XMLHttpRequest();
          xhr.open("GET", url, false);
          xhr.responseType = "arraybuffer";
          xhr.send(null);
          return new Uint8Array(xhr.response);
        };
      readAsync = async (url) => {
        var response = await fetch(url, { credentials: "same-origin" });
        if (response.ok) return response.arrayBuffer();
        throw new Error(response.status + " : " + response.url);
      };
    }
    console.log.bind(console);
    var err = console.error.bind(console);
    var wasmBinary;
    var ABORT = false;
    var EXITSTATUS;
    function getMemoryBuffer() {
      return wasmMemory.buffer;
    }
    function updateMemoryViews() {
      if (HEAP8?.buffer?.resizable) return;
      var b = getMemoryBuffer();
      Module["HEAP8"] = HEAP8 = new Int8Array(b);
      Module["HEAPU8"] = HEAPU8 = new Uint8Array(b);
    }
    function preRun() {}
    function initRuntime() {
      0;
      wasmExports["g"]();
    }
    function postRun() {}
    function abort(what) {
      what = `Aborted(${what})`;
      err(what);
      ABORT = true;
      what += ". Build with -sASSERTIONS for more info.";
      throw new WebAssembly.RuntimeError(what);
    }
    var wasmBinaryFile;
    function findWasmBinary() {
      return locateFile("zstd.wasm");
    }
    function getBinarySync(file) {
      if (file == wasmBinaryFile && wasmBinary)
        return new Uint8Array(wasmBinary);
      if (readBinary) return readBinary(file);
      throw "both async and sync fetching of the wasm failed";
    }
    async function getWasmBinary(binaryFile) {
      if (!wasmBinary)
        try {
          return await readAsync(binaryFile);
        } catch {}
      return getBinarySync(binaryFile);
    }
    async function instantiateArrayBuffer(binaryFile, imports) {
      try {
        var binary = await getWasmBinary(binaryFile);
        var instance = await WebAssembly.instantiate(binary, imports);
        return instance;
      } catch (reason) {
        err(`failed to asynchronously prepare wasm: ${reason}`);
        abort(reason);
      }
    }
    async function instantiateAsync(binary, binaryFile, imports) {
      if (!binary)
        try {
          var response = fetch(binaryFile, { credentials: "same-origin" });
          var instantiationResult = await WebAssembly.instantiateStreaming(
            response,
            imports,
          );
          return instantiationResult;
        } catch (reason) {
          err(`wasm streaming compile failed: ${reason}`);
          err("falling back to ArrayBuffer instantiation");
        }
      return instantiateArrayBuffer(binaryFile, imports);
    }
    function getWasmImports() {
      var imports = { a: wasmImports };
      return imports;
    }
    class ExitStatus {
      name = "ExitStatus";
      constructor(status) {
        this.message = `Program terminated with exit(${status})`;
        this.status = status;
      }
    }
    var HEAP8;
    var handleException = (e) => {
      if (e instanceof ExitStatus || e == "unwind") return EXITSTATUS;
      quit_(0, e);
    };
    var keepRuntimeAlive = () => true;
    var _proc_exit = (code) => {
      EXITSTATUS = code;
      if (!keepRuntimeAlive()) ABORT = true;
      quit_(0, new ExitStatus(code));
    };
    var maybeExit = () => {
      if (!keepRuntimeAlive())
        try {
          _exit(EXITSTATUS);
        } catch (e) {
          handleException(e);
        }
    };
    var callUserCallback = (func, ...args) => {
      if (ABORT) return;
      try {
        return func(...args);
      } catch (e) {
        handleException(e);
      } finally {
        maybeExit();
      }
    };
    var timers = new Map();
    var _emscripten_get_now = () => performance.now();
    var HEAPU8;
    var alignMemory = (size, alignment) =>
      Math.ceil(size / alignment) * alignment;
    var getHeapMax = () => 2147483648;
    var growMemory = (size) => {
      var oldHeapSize = wasmMemory.buffer.byteLength;
      var pages = ((size - oldHeapSize + 65535) / 65536) | 0;
      try {
        wasmMemory.grow(pages);
        updateMemoryViews();
        return 1;
      } catch (e) {}
    };
    var _exit = (status) => {
      EXITSTATUS = status;
      _proc_exit(status);
    };
    if (Module["wasmBinary"]) wasmBinary = Module["wasmBinary"];
    var __emscripten_timeout, wasmMemory;
    function assignWasmExports(wasmExports) {
      Module["_ZSTD_isError"] = wasmExports["h"];
      Module["_ZSTD_compressBound"] = wasmExports["i"];
      Module["_ZSTD_createCCtx"] = wasmExports["j"];
      Module["_ZSTD_freeCCtx"] = wasmExports["k"];
      Module["_ZSTD_compress_usingDict"] = wasmExports["l"];
      Module["_ZSTD_compress"] = wasmExports["m"];
      Module["_ZSTD_createDCtx"] = wasmExports["n"];
      Module["_ZSTD_freeDCtx"] = wasmExports["o"];
      Module["_ZSTD_getFrameContentSize"] = wasmExports["p"];
      Module["_ZSTD_decompress_usingDict"] = wasmExports["q"];
      Module["_ZSTD_decompress"] = wasmExports["r"];
      Module["_malloc"] = wasmExports["s"];
      Module["_free"] = wasmExports["t"];
      __emscripten_timeout = wasmExports["u"];
      wasmMemory = wasmExports["f"];
      wasmExports["__indirect_function_table"];
    }
    var wasmImports = {
      e: () => abort(""),
      d: () => {
        0;
      },
      a: (which, timeout_ms) => {
        if (timers.has(which)) {
          clearTimeout(timers.get(which));
          timers.delete(which);
        }
        if (!timeout_ms) return 0;
        var id = setTimeout(() => {
          timers.delete(which);
          callUserCallback(__emscripten_timeout, which, _emscripten_get_now());
        }, timeout_ms);
        timers.set(which, id);
        return 0;
      },
      b: (requestedSize) => {
        var oldSize = HEAPU8.length;
        requestedSize >>>= 0;
        var maxHeapSize = getHeapMax();
        if (requestedSize > maxHeapSize) return false;
        for (var cutDown = 1; cutDown <= 4; cutDown *= 2) {
          var overGrownHeapSize = oldSize * (1 + 0.2 / cutDown);
          overGrownHeapSize = Math.min(
            overGrownHeapSize,
            requestedSize + 100663296,
          );
          var newSize = Math.min(
            maxHeapSize,
            alignMemory(Math.max(requestedSize, overGrownHeapSize), 65536),
          );
          var replacement = growMemory(newSize);
          if (replacement) return true;
        }
        return false;
      },
      c: _proc_exit,
    };
    var wasmExports;
    wasmExports = await (async function () {
      var info = getWasmImports();
      wasmBinaryFile ??= findWasmBinary();
      var result = await instantiateAsync(wasmBinary, wasmBinaryFile, info);
      result.module;
      return (function (instance) {
        wasmExports = instance.exports;
        assignWasmExports(wasmExports);
        updateMemoryViews();
        return wasmExports;
      })(result.instance);
    })();
    await (async function () {
      preRun();
      if (ABORT) return;
      initRuntime();
      postRun();
    })();
    return Module;
  };
})();
export default createZstdModule;
