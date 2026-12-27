package io.github.v1xingyue.apexrally;

import android.app.AlertDialog;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.util.Log;
import android.widget.ProgressBar;
import android.widget.Toast;
import androidx.core.content.FileProvider;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;
import org.json.JSONObject;

/** A foreground, user-confirmed APK updater. All IO stays off the UI thread. */
final class AppUpdater {
    private final MainActivity activity;
    private final String channel;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final AtomicBoolean cancelled = new AtomicBoolean();
    private boolean resumed, checked, closed, awaitingPermission;
    private AlertDialog dialog;
    private UpdatePolicy available, ready;
    private File readyApk;

    AppUpdater(MainActivity activity, String channel) {
        this.activity = activity;
        this.channel = channel;
    }

    void onResume() {
        resumed = true;
        if (awaitingPermission) {
            awaitingPermission = false;
            if (canInstall()) install();
            else showReady();
        } else if (ready != null) showReady();
        else if (available != null) offer();
        if (!checked && !channel.isEmpty()) {
            checked = true;
            worker.execute(this::check);
        }
    }

    void onPause() { resumed = false; }

    void close() {
        closed = true;
        cancelled.set(true);
        worker.shutdownNow();
        if (dialog != null) dialog.dismiss();
    }

    private void check() {
        try {
            URI manifest = new URI(channel);
            UpdatePolicy.requireSameOrigin(manifest, manifest);
            HttpURLConnection connection = open(manifest, manifest);
            JSONObject json;
            try (InputStream input = connection.getInputStream(); ByteArrayOutputStream bytes = new ByteArrayOutputStream()) {
                byte[] buffer = new byte[4096];
                int n;
                while ((n = input.read(buffer)) != -1) {
                    if (bytes.size() + n > 32768) throw new IllegalArgumentException("Update metadata too large");
                    bytes.write(buffer, 0, n);
                }
                json = new JSONObject(bytes.toString(StandardCharsets.UTF_8.name()));
            } finally { connection.disconnect(); }
            PackageInfo installed = packageInfo(null);
            UpdatePolicy update = UpdatePolicy.parse(json, manifest, version(installed), activity.getPackageName(), signer(installed));
            if (update != null) ui(() -> { available = update; if (resumed) offer(); });
        } catch (Exception error) {
            // No connection or a rejected release must never prevent offline play.
            Log.i("ApexUpdater", "Update check unavailable: " + error.getClass().getSimpleName());
        }
    }

    private void offer() {
        if (dialog != null || available == null) return;
        UpdatePolicy update = available;
        available = null;
        show(new AlertDialog.Builder(activity)
            .setTitle("发现新版本 " + update.versionName)
            .setMessage(update.notes + "\n\n下载约 " + Math.max(1, (update.size + 1048575) / 1048576) + " MiB。覆盖安装将保留成绩和设置，安装前仍需系统确认。")
            .setPositiveButton("下载并更新", (d, w) -> {
                dialog = null;
                download(update);
            }).setNegativeButton("稍后", null).create());
    }

    private void download(UpdatePolicy update) {
        cancelled.set(false);
        ProgressBar progress = new ProgressBar(activity, null, android.R.attr.progressBarStyleHorizontal);
        progress.setMax(100);
        AlertDialog downloading = new AlertDialog.Builder(activity).setTitle("正在下载更新")
            .setMessage("下载完成后将校验文件与签名，再打开系统安装界面。")
            .setView(progress).setNegativeButton("取消", (d, w) -> cancelled.set(true)).create();
        downloading.setCancelable(false);
        show(downloading);
        worker.execute(() -> {
            File partial = null;
            try {
                File directory = new File(activity.getCacheDir(), "updates");
                if (!directory.isDirectory() && !directory.mkdirs()) throw new IllegalStateException("Cannot create update directory");
                File apk = new File(directory, "Apex-Rally.apk");
                boolean cached = false;
                if (apk.isFile()) {
                    try { verify(apk, update); cached = true; }
                    catch (Exception ignored) { /* A previous version will be replaced. */ }
                }
                if (!cached) {
                    partial = new File(directory, "Apex-Rally.apk.part");
                    HttpURLConnection connection = open(update.apk, new URI(channel));
                    try (InputStream input = connection.getInputStream(); FileOutputStream output = new FileOutputStream(partial)) {
                        long total = 0;
                        long deadline = System.nanoTime() + 300_000_000_000L;
                        int lastPercent = -1, n;
                        byte[] buffer = new byte[65536];
                        while ((n = input.read(buffer)) != -1) {
                            if (cancelled.get() || Thread.currentThread().isInterrupted()) throw new InterruptedException();
                            total += n;
                            if (total > update.size || System.nanoTime() > deadline) throw new IllegalArgumentException("Download exceeds expected bounds");
                            output.write(buffer, 0, n);
                            int percent = (int) (100 * total / update.size);
                            if (percent != lastPercent) {
                                lastPercent = percent;
                                ui(() -> progress.setProgress(percent));
                            }
                        }
                    } finally { connection.disconnect(); }
                    verify(partial, update);
                    if (apk.exists() && !apk.delete()) throw new IllegalStateException("Cannot replace cached APK");
                    if (!partial.renameTo(apk)) throw new IllegalStateException("Cannot finalize APK");
                }
                if (cancelled.get()) return;
                ui(() -> {
                    downloading.dismiss();
                    if (cancelled.get()) return;
                    ready = update;
                    readyApk = apk;
                    if (resumed) install();
                });
            } catch (Exception error) {
                ui(() -> {
                    downloading.dismiss();
                    if (!cancelled.get()) Toast.makeText(activity, "更新下载或校验失败，请下次启动时重试。", Toast.LENGTH_LONG).show();
                });
            } finally {
                if (partial != null && partial.exists() && !partial.delete()) Log.i("ApexUpdater", "Partial APK cleanup deferred");
            }
        });
    }

    private void verify(File apk, UpdatePolicy update) throws Exception {
        if (cancelled.get() || apk.length() != update.size) throw new IllegalArgumentException("APK size mismatch");
        MessageDigest hash = MessageDigest.getInstance("SHA-256");
        try (InputStream input = new FileInputStream(apk)) {
            byte[] buffer = new byte[65536];
            int n;
            while ((n = input.read(buffer)) != -1) {
                if (cancelled.get()) throw new InterruptedException();
                hash.update(buffer, 0, n);
            }
        }
        if (!hex(hash.digest()).equals(update.sha256)) throw new IllegalArgumentException("APK checksum mismatch");
        PackageInfo archive = packageInfo(apk);
        UpdatePolicy.verifyArchive(archive.packageName, version(archive), signer(archive),
            activity.getPackageName(), update.versionCode, signer(packageInfo(null)));
    }

    private boolean canInstall() {
        return Build.VERSION.SDK_INT < 26 || activity.getPackageManager().canRequestPackageInstalls();
    }

    private void showReady() {
        if (ready == null || dialog != null) return;
        show(new AlertDialog.Builder(activity).setTitle("更新已下载")
            .setMessage("安装 " + ready.versionName + "？如系统要求，请允许「巅峰飞驰」安装此来源的应用。")
            .setPositiveButton("继续安装", (d, w) -> { dialog = null; install(); })
            .setNegativeButton("稍后", (d, w) -> { ready = null; readyApk = null; }).create());
    }

    private void install() {
        if (ready == null || readyApk == null || !resumed) return;
        try {
            if (!canInstall()) {
                awaitingPermission = true;
                activity.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + activity.getPackageName())));
                return;
            }
            Uri uri = FileProvider.getUriForFile(activity, activity.getPackageName() + ".fileprovider", readyApk);
            Intent intent = new Intent(Intent.ACTION_VIEW).setDataAndType(uri, "application/vnd.android.package-archive")
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            intent.setClipData(ClipData.newRawUri("Apex Rally update", uri));
            activity.startActivity(intent);
            ready = null;
            readyApk = null;
        } catch (RuntimeException error) {
            awaitingPermission = false;
            Toast.makeText(activity, "无法打开系统安装界面，请稍后重试。", Toast.LENGTH_LONG).show();
        }
    }

    private void show(AlertDialog next) {
        if (activity.getBridge() != null) activity.getBridge().getWebView().evaluateJavascript("window.dispatchEvent(new Event('blur'))", null);
        dialog = next;
        next.setOnDismissListener(d -> { if (dialog == next) dialog = null; });
        next.show();
    }

    private void ui(Runnable action) {
        activity.runOnUiThread(() -> { if (!closed && !activity.isFinishing() && !activity.isDestroyed()) action.run(); });
    }

    private HttpURLConnection open(URI target, URI origin) throws Exception {
        for (int redirects = 0; redirects < 4; redirects++) {
            UpdatePolicy.requireSameOrigin(origin, target);
            HttpURLConnection connection = (HttpURLConnection) target.toURL().openConnection();
            connection.setConnectTimeout(8000);
            connection.setReadTimeout(15000);
            connection.setInstanceFollowRedirects(false);
            connection.setUseCaches(false);
            connection.setRequestProperty("Cache-Control", "no-cache");
            connection.setRequestProperty("Accept-Encoding", "identity");
            int status = connection.getResponseCode();
            if (status >= 300 && status < 400) {
                String location = connection.getHeaderField("Location");
                connection.disconnect();
                if (location == null) throw new IllegalArgumentException("Missing redirect location");
                target = target.resolve(location);
            } else if (status == 200) return connection;
            else {
                connection.disconnect();
                throw new IllegalArgumentException("Unexpected HTTP response: " + status);
            }
        }
        throw new IllegalArgumentException("Too many update redirects");
    }

    @SuppressWarnings("deprecation")
    private PackageInfo packageInfo(File apk) throws Exception {
        int flags = Build.VERSION.SDK_INT >= 28 ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES;
        PackageInfo info = apk == null ? activity.getPackageManager().getPackageInfo(activity.getPackageName(), flags)
            : activity.getPackageManager().getPackageArchiveInfo(apk.getAbsolutePath(), flags);
        if (info == null) throw new IllegalArgumentException("Invalid APK");
        return info;
    }

    @SuppressWarnings("deprecation")
    private static long version(PackageInfo info) { return Build.VERSION.SDK_INT >= 28 ? info.getLongVersionCode() : info.versionCode; }

    @SuppressWarnings("deprecation")
    private static String signer(PackageInfo info) throws Exception {
        Signature[] signatures = Build.VERSION.SDK_INT >= 28 && info.signingInfo != null ? info.signingInfo.getApkContentsSigners() : info.signatures;
        if (signatures == null || signatures.length != 1) throw new IllegalArgumentException("Expected one release signer");
        return hex(MessageDigest.getInstance("SHA-256").digest(signatures[0].toByteArray()));
    }

    private static String hex(byte[] bytes) {
        StringBuilder result = new StringBuilder(bytes.length * 2);
        for (byte b : bytes) result.append(String.format(java.util.Locale.ROOT, "%02x", b & 255));
        return result.toString();
    }
}
