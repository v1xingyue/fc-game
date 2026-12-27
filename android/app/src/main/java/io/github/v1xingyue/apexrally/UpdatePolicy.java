package io.github.v1xingyue.apexrally;

import java.net.URI;
import java.util.Locale;
import org.json.JSONObject;

/** The release-channel contract, kept independent of Android for regression tests. */
final class UpdatePolicy {
    static final long MAX_APK_BYTES = 200L * 1024 * 1024;
    final long versionCode;
    final String versionName;
    final String notes;
    final URI apk;
    final String sha256;
    final long size;

    private UpdatePolicy(long versionCode, String versionName, String notes, URI apk, String sha256, long size) {
        this.versionCode = versionCode;
        this.versionName = versionName;
        this.notes = notes;
        this.apk = apk;
        this.sha256 = sha256;
        this.size = size;
    }

    static UpdatePolicy parse(JSONObject json, URI manifest, long installedVersion, String packageName, String signer) throws Exception {
        if (json.getInt("schemaVersion") != 1 || !packageName.equals(json.getString("packageName"))) {
            throw new IllegalArgumentException("Wrong update channel");
        }
        long version = json.getLong("versionCode");
        if (version <= installedVersion) return null;
        if (version > Integer.MAX_VALUE) throw new IllegalArgumentException("Invalid version code");
        String certificate = json.getString("signerSha256").toLowerCase(Locale.ROOT);
        if (!certificate.matches("[a-f0-9]{64}") || !certificate.equals(signer)) {
            throw new IllegalArgumentException("Release signer changed");
        }
        URI apk = new URI(json.getString("apkUrl"));
        requireSameOrigin(manifest, apk);
        String hash = json.getString("sha256").toLowerCase(Locale.ROOT);
        long size = json.getLong("size");
        String name = json.getString("versionName");
        String notes = json.optString("notes", "性能改进与问题修复");
        if (!hash.matches("[a-f0-9]{64}") || size <= 0 || size > MAX_APK_BYTES || name.isEmpty() || name.length() > 80 || notes.length() > 2000) {
            throw new IllegalArgumentException("Invalid update metadata");
        }
        return new UpdatePolicy(version, name, notes, apk, hash, size);
    }

    static void requireSameOrigin(URI source, URI target) {
        if (!"https".equalsIgnoreCase(source.getScheme()) || !"https".equalsIgnoreCase(target.getScheme()) ||
            source.getHost() == null || !source.getHost().equalsIgnoreCase(target.getHost()) ||
            port(source) != port(target) || target.getUserInfo() != null || target.getFragment() != null) {
            throw new IllegalArgumentException("Updates must use the configured HTTPS origin");
        }
    }

    static void verifyArchive(String packageName, long version, String certificate, String expectedPackage, long expectedVersion, String expectedCertificate) {
        if (!expectedPackage.equals(packageName) || version != expectedVersion || !expectedCertificate.equals(certificate)) {
            throw new IllegalArgumentException("APK identity does not match this update");
        }
    }

    private static int port(URI uri) { return uri.getPort() == -1 ? 443 : uri.getPort(); }
}
