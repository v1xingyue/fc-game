package io.github.v1xingyue.apexrally;

import android.os.Bundle;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private AppUpdater updater;
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        hideSystemBars();
        updater = new AppUpdater(this, BuildConfig.UPDATE_URL);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    private void hideSystemBars() {
        WindowInsetsControllerCompat controller = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        controller.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        controller.hide(WindowInsetsCompat.Type.systemBars());
    }

    @Override
    public void onPause() {
        if (updater != null) updater.onPause();
        // Reuse the game's blur handler to release touch inputs and pause racing.
        if (getBridge() != null) {
            getBridge().getWebView().evaluateJavascript("window.dispatchEvent(new Event('blur'))", null);
        }
        super.onPause();
    }

    @Override
    public void onResume() {
        super.onResume();
        if (updater != null) updater.onResume();
    }

    @Override
    public void onDestroy() {
        if (updater != null) updater.close();
        super.onDestroy();
    }
}
