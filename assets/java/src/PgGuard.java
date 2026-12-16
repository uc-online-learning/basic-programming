import java.io.FileInputStream;

/**
 * Called at the start of every loop body in student code (java-runner.js
 * inserts the calls before compiling). In the browser, Java runs on the same
 * thread as the page, so a loop that never ends would freeze the page.
 * tick() stops the program after its time limit, and pauses briefly now and
 * then so the page stays responsive while a long loop runs.
 *
 * Time spent waiting for the student to type input does not count toward
 * the limit. In interactive mode, the Stop button writes "1" to a stop file
 * that tick() and the input stream check.
 */
public final class PgGuard {
    static volatile long deadline = Long.MAX_VALUE;
    /** When the program started waiting for input, or 0 when it is not waiting. */
    static volatile long waitStart = 0;
    static volatile String stopFile = null;
    /**
     * Line of student code that ran last. java-runner.js puts "PgGuard.ln=N;"
     * at the start of each statement line, because stack traces in the browser
     * have no line numbers.
     */
    public static int ln = 0;
    private static int counter = 0;
    private static long lastPause = 0;

    private PgGuard() { }

    public static void tick() {
        if ((++counter & 1023) != 0) return;
        long now = System.currentTimeMillis();
        if (now > deadline) throw new PgTimeout();
        if (now - lastPause > 50) {
            lastPause = now;
            if (stopRequested()) throw new PgStop();
            try { Thread.sleep(1); } catch (InterruptedException ignored) { }
        }
    }

    /**
     * Replaces System.exit() in student code (java-runner.js rewrites the
     * call). Ending the whole JVM would break the page, so this only ends
     * the student's program.
     */
    public static void exit(int status) {
        throw new PgExit(status);
    }

    static void start(long timeoutMs) {
        counter = 0;
        ln = 0;
        waitStart = 0;
        lastPause = System.currentTimeMillis();
        deadline = lastPause + timeoutMs;
    }

    static void stop() {
        deadline = Long.MAX_VALUE;
        waitStart = 0;
        stopFile = null;
    }

    static void beginWait() {
        waitStart = System.currentTimeMillis();
    }

    static void endWait() {
        long started = waitStart;
        if (started != 0) {
            long waited = System.currentTimeMillis() - started;
            if (deadline != Long.MAX_VALUE) deadline += waited;
        }
        waitStart = 0;
    }

    /**
     * Asks the page whether Stop was pressed. Implemented in JavaScript
     * (java-runner.js passes Java_PgGuard_jsStop to cheerpjInit). Returns 1
     * when Stop was pressed.
     */
    private static native int jsStop();

    /** 1 = the JavaScript native works, -1 = not available, 0 = not tried yet. */
    private static int nativeState = 0;

    static boolean stopRequested() {
        if (stopFile == null) return false;
        if (nativeState >= 0) {
            try {
                if (jsStop() == 1) return true;
                nativeState = 1;
            } catch (Throwable t) {
                nativeState = -1;
            }
        }
        return stopFileSays();
    }

    /** Fallback when the JavaScript native is not available: read the stop file. */
    private static boolean stopFileSays() {
        String f = stopFile;
        if (f == null) return false;
        FileInputStream in = null;
        try {
            in = new FileInputStream(f);
            return in.read() == '1';
        } catch (Throwable t) {
            return false;
        } finally {
            if (in != null) try { in.close(); } catch (Throwable ignored) { }
        }
    }

    /** Thrown by exit(). An Error, so catch (Exception e) does not swallow it. */
    public static final class PgExit extends Error {
        final int status;
        PgExit(int status) { super("exit", null, false, false); this.status = status; }
    }

    /** Thrown when the time limit is reached. */
    public static final class PgTimeout extends Error {
        PgTimeout() { super("time limit", null, false, false); }
    }

    /** Thrown when the student presses Stop. */
    public static final class PgStop extends Error {
        PgStop() { super("stopped", null, false, false); }
    }
}
