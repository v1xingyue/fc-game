package io.github.v1xingyue.apexrally;

import static org.junit.Assert.*;
import java.net.URI;
import org.json.JSONObject;
import org.junit.Test;

public class UpdatePolicyTest {
    private static final String CERT = "a".repeat(64);
    private static final String PACKAGE = "io.github.v1xingyue.apexrally";
    private static final URI CHANNEL = URI.create("https://example.com/game/downloads/android-update.json");

    private JSONObject release() throws Exception {
        return new JSONObject().put("schemaVersion", 1).put("packageName", PACKAGE).put("versionCode", 20)
            .put("versionName", "0.1.20").put("apkUrl", "https://example.com/game/downloads/Apex-Rally.apk")
            .put("signerSha256", CERT).put("sha256", "b".repeat(64)).put("size", 123456).put("notes", "更新说明");
    }

    private UpdatePolicy parse(JSONObject json, long current) throws Exception {
        return UpdatePolicy.parse(json, CHANNEL, current, PACKAGE, CERT);
    }

    @Test public void acceptsOnlyNewerVersionsAndKeepsReleaseMetadata() throws Exception {
        assertNull(parse(release(), 20));
        assertNull(parse(release(), 21));
        UpdatePolicy update = parse(release(), 19);
        assertEquals(20, update.versionCode);
        assertEquals("0.1.20", update.versionName);
        assertEquals("更新说明", update.notes);
    }

    @Test public void rejectsAnotherApplicationOrSigningKey() throws Exception {
        assertThrows(IllegalArgumentException.class, () -> parse(release().put("packageName", "other.app"), 1));
        assertThrows(IllegalArgumentException.class, () -> parse(release().put("signerSha256", "c".repeat(64)), 1));
    }

    @Test public void rejectsUntrustedOriginsIncludingRedirectDestinations() {
        for (String target : new String[]{"http://example.com/a.apk", "https://other.example/a.apk", "https://example.com:444/a.apk", "https://user@example.com/a.apk", "https://example.com/a.apk#fragment"}) {
            assertThrows(target, IllegalArgumentException.class, () -> UpdatePolicy.requireSameOrigin(CHANNEL, URI.create(target)));
        }
        UpdatePolicy.requireSameOrigin(CHANNEL, URI.create("https://example.com:443/a.apk"));
    }

    @Test public void rejectsCorruptOrUnboundedMetadata() throws Exception {
        for (long size : new long[]{0, -1, UpdatePolicy.MAX_APK_BYTES + 1}) {
            assertThrows(IllegalArgumentException.class, () -> parse(release().put("size", size), 1));
        }
        assertThrows(IllegalArgumentException.class, () -> parse(release().put("sha256", "invalid"), 1));
        assertThrows(IllegalArgumentException.class, () -> parse(release().put("versionCode", 2147483648L), 1));
        assertThrows(IllegalArgumentException.class, () -> parse(release().put("schemaVersion", 2), 1));
    }

    @Test public void rejectsReplacedArchivesEvenIfMetadataLookedValid() {
        UpdatePolicy.verifyArchive(PACKAGE, 20, CERT, PACKAGE, 20, CERT);
        assertThrows(IllegalArgumentException.class, () -> UpdatePolicy.verifyArchive("other.app", 20, CERT, PACKAGE, 20, CERT));
        assertThrows(IllegalArgumentException.class, () -> UpdatePolicy.verifyArchive(PACKAGE, 19, CERT, PACKAGE, 20, CERT));
        assertThrows(IllegalArgumentException.class, () -> UpdatePolicy.verifyArchive(PACKAGE, 20, "c".repeat(64), PACKAGE, 20, CERT));
    }
}
