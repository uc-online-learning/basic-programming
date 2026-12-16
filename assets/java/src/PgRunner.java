import java.io.*;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.net.URL;
import java.net.URLClassLoader;
import java.security.Permission;

/**
 * Runs one student program for the course pages (see java-runner.js).
 *
 * Usage: PgRunner <classDir> <className> <inputFile> <resultDir> <timeoutMs> [echo]
 *        PgRunner --mkdir <classDir>   (prepare the folder before compiling)
 *
 * - Loads the compiled class with a fresh class loader, so every run uses
 *   the newest code even though the browser keeps one JVM alive.
 * - Feeds the input file to System.in (Scanner works normally).
 * - Captures System.out and System.err into files in resultDir.
 * - Stops waiting after timeoutMs (infinite loops) and caps output size.
 * - Turns System.exit() in student code into a normal end of the program.
 *
 * Writes resultDir/out.txt, resultDir/err.txt and resultDir/status.txt.
 * status.txt is "ok", "timeout", "outputlimit" or
 * "exception|<class name>|<message>".
 */
public class PgRunner {

    static final int OUTPUT_LIMIT = 20000;

    static class OutputLimitError extends Error {
        OutputLimitError() { super("output limit"); }
    }

    static class ExitRequested extends SecurityException {
        ExitRequested() { super("exit"); }
    }

    /** Byte buffer that refuses to grow past the limit. */
    static class LimitedBuffer extends ByteArrayOutputStream {
        volatile boolean full = false;
        @Override public synchronized void write(int b) {
            if (count >= OUTPUT_LIMIT) { full = true; throw new OutputLimitError(); }
            super.write(b);
        }
        @Override public synchronized void write(byte[] b, int off, int len) {
            if (count + len > OUTPUT_LIMIT) {
                int room = Math.max(0, OUTPUT_LIMIT - count);
                super.write(b, off, room);
                full = true;
                throw new OutputLimitError();
            }
            super.write(b, off, len);
        }
    }

    public static void main(String[] args) throws Exception {
        // "--mkdir <dir>": create the output folder for the compiler
        // (javac from JDK 8 does not create it) and remove old runs.
        if (args.length == 2 && args[0].equals("--mkdir")) {
            File dir = new File(args[1]);
            dir.mkdirs();
            cleanOldRuns(dir);
            return;
        }
        final File classDir = new File(args[0]);
        final String className = args[1];
        final File inputFile = new File(args[2]);
        final File resultDir = new File(args[3]);
        final long timeoutMs = Long.parseLong(args[4]);
        final boolean echo = args.length > 5 && args[5].equals("echo");
        resultDir.mkdirs();
        cleanOldRuns(classDir);

        final LimitedBuffer out = new LimitedBuffer();
        final LimitedBuffer err = new LimitedBuffer();
        final PrintStream oldOut = System.out;
        final PrintStream oldErr = System.err;
        final InputStream oldIn = System.in;
        final String[] status = { "ok" };

        byte[] inputBytes = inputFile.exists() ? readAll(inputFile) : new byte[0];
        System.setIn(new LineInput(inputBytes, echo ? out : null));
        System.setOut(new PrintStream(out, true, "UTF-8"));
        System.setErr(new PrintStream(err, true, "UTF-8"));

        // Block System.exit() from student code (it would stop the whole JVM).
        SecurityManager oldSm = null;
        boolean smInstalled = false;
        try {
            oldSm = System.getSecurityManager();
            System.setSecurityManager(new SecurityManager() {
                @Override public void checkExit(int status) {
                    if (Thread.currentThread().getName().equals("main-student")) throw new ExitRequested();
                }
                @Override public void checkPermission(Permission perm) { }
                @Override public void checkPermission(Permission perm, Object context) { }
            });
            smInstalled = true;
        } catch (Throwable t) {
            // Not available on this JVM; System.exit() then ends the run.
        }

        final URLClassLoader loader = new URLClassLoader(new URL[] { classDir.toURI().toURL() }, PgRunner.class.getClassLoader());

        Thread student = new Thread(new Runnable() {
            public void run() {
                try {
                    Class<?> cls = Class.forName(className, true, loader);
                    Method main = findMain(cls);
                    if (main == null) throw new NoSuchMethodException("main");
                    main.setAccessible(true);
                    Object target = null;
                    if (!Modifier.isStatic(main.getModifiers())) {
                        // Java 25: an instance main method, e.g. "void main() { ... }"
                        java.lang.reflect.Constructor<?> ctor = cls.getDeclaredConstructor();
                        ctor.setAccessible(true);
                        target = ctor.newInstance();
                    }
                    if (main.getParameterTypes().length == 1) main.invoke(target, (Object) new String[0]);
                    else main.invoke(target);
                } catch (InvocationTargetException ite) {
                    report(ite.getCause(), status, out, err);
                } catch (NoSuchMethodException nsme) {
                    status[0] = "exception|NoMainMethod|" + className;
                    System.err.println("Tidak ditemukan method main di class " + className + ". Tulis public static void main(String[] args) atau, di Java 25, void main().");
                } catch (Throwable t) {
                    report(t, status, out, err);
                } finally {
                    try { System.out.flush(); } catch (Throwable ignored) { }
                }
            }
        }, "main-student");
        student.setDaemon(true);
        PgGuard.start(timeoutMs);
        student.start();
        student.join(timeoutMs + 1000);
        PgGuard.stop();

        if (student.isAlive()) {
            status[0] = "timeout";
            try { student.stop(); } catch (Throwable ignored) { }
        }

        System.setOut(oldOut);
        System.setErr(oldErr);
        System.setIn(oldIn);
        if (smInstalled) {
            try { System.setSecurityManager(oldSm); } catch (Throwable ignored) { }
        }
        try { loader.close(); } catch (Throwable ignored) { }

        writeFile(new File(resultDir, "out.txt"), out.toByteArray());
        writeFile(new File(resultDir, "err.txt"), err.toByteArray());
        writeFile(new File(resultDir, "status.txt"), status[0].getBytes("UTF-8"));
    }

    /**
     * Gives the input to the program one line at a time. With echo on, each
     * line is copied to the output when the program reads it, so the output
     * looks like a terminal session ("Nilai: 85").
     */
    static class LineInput extends InputStream {
        private final byte[] data;
        private int pos = 0;
        private final LimitedBuffer echoTo;

        LineInput(byte[] data, LimitedBuffer echoTo) {
            this.data = data;
            this.echoTo = echoTo;
        }

        @Override public int read() {
            if (pos >= data.length) return -1;
            byte b = data[pos++];
            if (echoTo != null) { try { echoTo.write(b); } catch (Throwable ignored) { } }
            return b & 0xff;
        }

        @Override public int read(byte[] b, int off, int len) {
            if (pos >= data.length) return -1;
            if (len == 0) return 0;
            int end = pos;
            while (end < data.length && end - pos < len) {
                if (data[end++] == '\n') break;
            }
            int n = end - pos;
            System.arraycopy(data, pos, b, off, n);
            if (echoTo != null) { try { echoTo.write(data, pos, n); } catch (Throwable ignored) { } }
            pos = end;
            return n;
        }

        @Override public int available() { return 0; }
    }

    static byte[] readAll(File f) throws IOException {
        FileInputStream fis = new FileInputStream(f);
        try {
            ByteArrayOutputStream bos = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            while ((n = fis.read(buf)) > 0) bos.write(buf, 0, n);
            return bos.toByteArray();
        } finally { fis.close(); }
    }

    static void report(Throwable t, String[] status, LimitedBuffer out, LimitedBuffer err) {
        if (t instanceof OutputLimitError || out.full || err.full) { status[0] = "outputlimit"; return; }
        if (t instanceof ExitRequested || t instanceof PgGuard.PgExit) { status[0] = "ok"; return; }
        if (t instanceof ThreadDeath || t instanceof PgGuard.PgTimeout) { status[0] = "timeout"; return; }
        String name = t.getClass().getName();
        String msg = t.getMessage() == null ? "" : t.getMessage();
        status[0] = "exception|" + name + "|" + msg.replace('\n', ' ');
        StringBuilder sb = new StringBuilder();
        sb.append("Exception in thread \"main\" ").append(t.toString()).append('\n');
        for (StackTraceElement e : t.getStackTrace()) {
            String c = e.getClassName();
            if (c.startsWith("PgRunner") || c.startsWith("sun.") || c.startsWith("jdk.internal.")
                    || c.startsWith("java.lang.reflect.") || c.startsWith("java.lang.Thread")) continue;
            if (c.startsWith("java.") || c.startsWith("javax.")) {
                // Library frames: keep only the ones directly above student code.
                continue;
            }
            sb.append("\tat ").append(e.toString()).append('\n');
        }
        try {
            err.write(sb.toString().getBytes("UTF-8"));
        } catch (Throwable ignored) { }
    }

    /**
     * Finds the method to start, following the Java 25 launch rules:
     * main(String[]) before main(), static or not, any access level.
     */
    static Method findMain(Class<?> cls) {
        Method noArgs = null;
        for (Class<?> c = cls; c != null && c != Object.class; c = c.getSuperclass()) {
            for (Method m : c.getDeclaredMethods()) {
                if (!m.getName().equals("main") || m.getReturnType() != void.class) continue;
                Class<?>[] params = m.getParameterTypes();
                if (params.length == 1 && params[0] == String[].class) return m;
                if (params.length == 0 && noArgs == null) noArgs = m;
            }
        }
        return noArgs;
    }

    /** Delete earlier run folders next to this one, so the browser storage does not fill up. */
    static void cleanOldRuns(File current) {
        try {
            File parent = current.getAbsoluteFile().getParentFile();
            File[] siblings = parent == null ? null : parent.listFiles();
            if (siblings == null) return;
            for (File f : siblings) {
                if (f.isDirectory() && f.getName().startsWith("run-") && !f.getName().equals(current.getName())) deleteTree(f);
            }
        } catch (Throwable ignored) { }
    }

    static void deleteTree(File f) {
        File[] children = f.listFiles();
        if (children != null) for (File c : children) deleteTree(c);
        f.delete();
    }

    static void writeFile(File f, byte[] data) throws IOException {
        FileOutputStream fos = new FileOutputStream(f);
        try { fos.write(data); } finally { fos.close(); }
    }
}
