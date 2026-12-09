/*
 * py-worker.js
 * Runs Python (Pyodide) in a module Web Worker so that an infinite loop in a
 * student's code never freezes the page. The main page (playground.js)
 * stops this worker after a timeout and starts a fresh one.
 */

let pyodide = null;
let ready = null;
let currentId = null;

const OUTPUT_LIMIT = 20000; // characters per run
let outCount = 0;
let truncated = false;
const buffers = { stdout: "", stderr: "" };
const decoders = { stdout: new TextDecoder(), stderr: new TextDecoder() };

function flush(stream) {
  if (buffers[stream]) {
    self.postMessage({ type: "out", id: currentId, stream, text: buffers[stream] });
    buffers[stream] = "";
  }
}

function makeWriter(stream) {
  return {
    isatty: false,
    write(buf) {
      if (truncated) throw new Error("OUTPUT_LIMIT");
      const text = decoders[stream].decode(buf, { stream: true });
      outCount += text.length;
      buffers[stream] += text;
      if (outCount > OUTPUT_LIMIT) {
        flush(stream);
        truncated = true;
        throw new Error("OUTPUT_LIMIT");
      }
      if (buffers[stream].includes("\n") || buffers[stream].length >= 256) flush(stream);
      return buf.length;
    },
  };
}

const PRELUDE = `
import sys, builtins, traceback, linecache

try:
    sys.stdout.reconfigure(line_buffering=True)
    sys.stderr.reconfigure(line_buffering=True)
except Exception:
    pass

def _run_user_code(code, stdin_text, echo):
    lines = stdin_text.split("\\n") if stdin_text else []
    if lines and lines[-1] == "":
        lines.pop()
    it = iter(lines)

    def _input(prompt=""):
        if echo:
            sys.stdout.write(str(prompt))
        try:
            line = next(it)
        except StopIteration:
            if echo:
                sys.stdout.write("\\n")
            raise EOFError("input() dipanggil, tetapi tidak ada lagi baris di kotak Input")
        if echo:
            sys.stdout.write(line + "\\n")
        return line.rstrip("\\r")

    linecache.cache["main.py"] = (len(code), None, code.splitlines(True), "main.py")
    g = {"__name__": "__main__", "__builtins__": builtins, "input": _input}
    try:
        exec(compile(code, "main.py", "exec"), g)
    except SystemExit:
        pass
    except BaseException as e:
        try:
            sys.stdout.flush()
        except BaseException:
            pass
        frames = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == "main.py"]
        msg = ""
        if frames:
            msg += "Traceback (most recent call last):\\n" + "".join(traceback.format_list(frames))
        msg += "".join(traceback.format_exception_only(type(e), e))
        try:
            sys.stderr.write(msg)
        except BaseException:
            pass
        return type(e).__name__ + "|" + str(e)
    finally:
        try:
            sys.stdout.flush()
            sys.stderr.flush()
        except BaseException:
            pass
    return None
`;

self.onmessage = async (event) => {
  const msg = event.data;

  if (msg.type === "init") {
    ready = (async () => {
      const { loadPyodide } = await import(msg.base + "pyodide.mjs");
      pyodide = await loadPyodide({ indexURL: msg.base });
      pyodide.setStdout(makeWriter("stdout"));
      pyodide.setStderr(makeWriter("stderr"));
      pyodide.runPython(PRELUDE);
      const pyVersion = pyodide.runPython("import sys; sys.version.split()[0]");
      self.postMessage({ type: "ready", pyVersion });
    })().catch((err) => {
      self.postMessage({ type: "load-error", message: String(err && err.message ? err.message : err) });
    });
    return;
  }

  if (msg.type === "run") {
    await ready;
    currentId = msg.id;
    outCount = 0;
    truncated = false;
    let error = null;
    const runFn = pyodide.globals.get("_run_user_code");
    try {
      error = runFn(msg.code, msg.stdin || "", !!msg.echo);
    } catch (err) {
      error = "InternalError|" + String(err && err.message ? err.message : err);
    } finally {
      runFn.destroy();
    }
    flush("stdout");
    flush("stderr");
    if (truncated) error = "OutputLimit|";
    self.postMessage({ type: "done", id: msg.id, error: error || null });
  }
};
