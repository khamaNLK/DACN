package com.dacn.techstore.mobile;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.view.Gravity;
import android.view.View;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

/**
 * TechStore Pro Mobile App (Android Native Shell + Linked Spring Boot / Cloud WebApp)
 * Do An Chuyen Nganh CNPM - HCMUNRE
 * Sinh vien: Nguyen Lu Kham (1250080079) - GVHD: ThS. Nguyen Thanh Truyen
 */
public class MainActivity extends Activity {

    private static final String PREFS_NAME = "techstore_android_prefs";
    private static final String KEY_SERVER_URL = "server_url";
    // Default linked backend URL (local LAN Spring Boot server; gracefully falls back to built-in Cloud 24/7 Engine if unreachable)
    private static final String DEFAULT_SERVER_URL = "http://192.168.88.204:8080";

    private WebView webView;
    private View splashOverlay;
    private SharedPreferences prefs;
    private long lastBackPressMs = 0L;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.parseColor("#F8FAFC"));

        // 1. Configure WebView
        webView = new WebView(this);
        webView.setLayoutParams(new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setAllowFileAccessFromFileURLs(true);
        settings.setAllowUniversalAccessFromFileURLs(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        settings.setUserAgentString(settings.getUserAgentString() + " TechStoreAndroidApp/2.0");

        // Native JS Bridge (window.TechStoreAndroid)
        webView.addJavascriptInterface(new TechStoreBridge(), "TechStoreAndroid");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String scheme = uri.getScheme();
                if ("tel".equalsIgnoreCase(scheme) || "mailto".equalsIgnoreCase(scheme)) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, uri));
                    } catch (Exception ignored) {}
                    return true;
                }
                return false;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                hideSplashSmoothly();
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage consoleMessage) {
                return true;
            }
        });

        root.addView(webView);

        // 2. Native Branded Splash Overlay
        splashOverlay = buildSplashOverlay();
        root.addView(splashOverlay);

        setContentView(root);

        // Load bundled TechStore Pro WebApp (instant startup + live-linked to Spring Boot / Cloud API)
        webView.loadUrl("file:///android_asset/www/index.html#/home");
    }

    private View buildSplashOverlay() {
        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setGravity(Gravity.CENTER);
        layout.setBackgroundColor(Color.parseColor("#0284C7"));
        layout.setLayoutParams(new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));
        int pad = dp(32);
        layout.setPadding(pad, pad, pad, pad);

        ImageView logo = new ImageView(this);
        logo.setImageResource(R.mipmap.ic_launcher);
        LinearLayout.LayoutParams logoLp = new LinearLayout.LayoutParams(dp(96), dp(96));
        logoLp.bottomMargin = dp(18);
        logo.setLayoutParams(logoLp);
        layout.addView(logo);

        TextView title = new TextView(this);
        title.setText("TechStore");
        title.setTextColor(Color.WHITE);
        title.setTextSize(28);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setGravity(Gravity.CENTER);
        layout.addView(title);

        TextView subtitle = new TextView(this);
        subtitle.setText("Laptop • Build PC AI • Đa Kho IoT Toàn Quốc");
        subtitle.setTextColor(Color.parseColor("#E0F2FE"));
        subtitle.setTextSize(14);
        subtitle.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams subLp = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
        );
        subLp.topMargin = dp(6);
        subLp.bottomMargin = dp(28);
        subtitle.setLayoutParams(subLp);
        layout.addView(subtitle);

        ProgressBar spinner = new ProgressBar(this);
        spinner.setIndeterminate(true);
        layout.addView(spinner);

        return layout;
    }

    private void hideSplashSmoothly() {
        if (splashOverlay == null || splashOverlay.getVisibility() == View.GONE) return;
        splashOverlay.postDelayed(() -> {
            splashOverlay.animate()
                    .alpha(0f)
                    .setDuration(320)
                    .withEndAction(() -> splashOverlay.setVisibility(View.GONE))
                    .start();
        }, 350);
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
            return;
        }
        long now = System.currentTimeMillis();
        if (now - lastBackPressMs < 2000) {
            super.onBackPressed();
        } else {
            lastBackPressMs = now;
            Toast.makeText(this, "Nhấn Quay lại lần nữa để thoát TechStore", Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
        }
        super.onDestroy();
    }

    public class TechStoreBridge {
        @JavascriptInterface
        public String getServerUrl() {
            return prefs.getString(KEY_SERVER_URL, DEFAULT_SERVER_URL);
        }

        @JavascriptInterface
        public void setServerUrl(String url) {
            prefs.edit().putString(KEY_SERVER_URL, url == null ? "" : url.trim()).apply();
        }

        @JavascriptInterface
        public String getAppVersion() {
            return "2.0.0";
        }

        @JavascriptInterface
        public void showNativeToast(String message) {
            runOnUiThread(() -> Toast.makeText(MainActivity.this, message, Toast.LENGTH_SHORT).show());
        }

        @JavascriptInterface
        public void printPage() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                    PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                    if (pm != null && webView != null) {
                        PrintDocumentAdapter adapter = webView.createPrintDocumentAdapter("TechStore_Document");
                        pm.print("TechStore Document", adapter, new PrintAttributes.Builder().build());
                    }
                }
            });
        }
    }
}
