/**
 * Called at the start of every loop body in student code (java-runner.js
 * inserts the calls before compiling). In the browser, Java runs on the same
 * thread as the page, so a loop that never ends would freeze the page.
 * tick() stops the program after its time limit, and pauses briefly now and
 * then so the page stays responsive while a long loop runs.
 */
public final class PgGuard {
    static volatile long deadline = Long.MAX_VALUE;
    private static int counter = 0;
    private static long lastPause = 0;

    private PgGuard() { }

    public static void tick() {
        if ((++counter & 1023) != 0) return;
        long now = System.currentTimeMillis();
        if (now > deadline) throw new PgTimeout();
        if (now - lastPause > 50) {
            lastPause = now;
            try { Thread.sleep(1); } catch (InterruptedException ignored) { }
        }
    }

    static void start(long timeoutMs) {
        counter = 0;
        lastPause = System.currentTimeMillis();
        deadline = lastPause + timeoutMs;
    }

    static void stop() {
        deadline = Long.MAX_VALUE;
    }

    /**
     * Replaces System.exit() in student code (java-runner.js rewrites the
     * call). Ending the whole JVM would break the page, so this only ends
     * the student's program.
     */
    public static void exit(int status) {
        throw new PgExit(status);
    }

    /** Thrown by exit(). An Error, so catch (Exception e) does not swallow it. */
    public static final class PgExit extends Error {
        final int status;
        PgExit(int status) { super("exit", null, false, false); this.status = status; }
    }

    /** Thrown when the time limit is reached. An Error, so catch (Exception e) in student code does not swallow it. */
    public static final class PgTimeout extends Error {
        PgTimeout() { super("time limit", null, false, false); }
    }
}
