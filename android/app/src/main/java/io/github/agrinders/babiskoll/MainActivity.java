package io.github.agrinders.babiskoll;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.content.ActivityNotFoundException;
import android.content.ContentValues;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Bäbiskoll: the web app shown full screen without a title bar. All data stays on the phone.
 *
 * Updates come from GitHub: every start fetches index.html from the repo's main branch, so a push updates the app
 * without a new APK. The files of the newest version are saved on the phone, and the copy built into the APK is
 * used when there is no connection. Everything is served from one address, so the data is the same whichever
 * copy is shown.
 */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String BASE = "/app/";
    private static final String HOME = "https://" + HOST + BASE + "index.html";
    private static final String LIVE = "https://raw.githubusercontent.com/Agrinders/Babykoll/main/";
    private static final Pattern BUILD_RE = Pattern.compile("const BUILD=\"([0-9a-z]+)\"");

    private WebView web;
    private ValueCallback<Uri[]> pick;
    private static final int PICK = 7;
    private String bundledBuild = "";
    private volatile String currentBuild = "";

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        bundledBuild = readBuild(readAsset("index.html"));
        currentBuild = bundledBuild;
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUserAgentString(s.getUserAgentString() + " BabiskollApp/" + versionName());
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!HOST.equals(u.getHost()) || u.getPath() == null || !u.getPath().startsWith(BASE)) return null;
                return serve(u.getPath().substring(BASE.length()));
            }

            @Override
            public void onPageFinished(WebView v, String url) {
                if (pendingGo != null) { final String g = pendingGo; pendingGo = null; v.postDelayed(() -> goTo(g), 600); }
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException e) { /* nothing can open it */ }
                return true;
            }
        });
        // "Läs in säkerhetskopia": lets the page open the phone's file picker.
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (pick != null) pick.onReceiveValue(null);
                pick = cb;
                try {
                    Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                    startActivityForResult(Intent.createChooser(i, "Välj säkerhetskopia"), PICK);
                } catch (ActivityNotFoundException e) {
                    pick = null;
                    return false;
                }
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(), "BabiskollApp");
        if (saved != null) web.restoreState(saved); else web.loadUrl(HOME);
        Alarms.channel(this);
        pendingGo = getIntent().getStringExtra("go");
    }

    /* Tapping a notification opens the right page. */
    private String pendingGo;

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        String g = i.getStringExtra("go");
        if (g != null) goTo(g);
    }

    private void goTo(String g) {
        String safe = g.replaceAll("[^a-z]", "");
        web.evaluateJavascript("try{go('" + safe + "')}catch(e){}", null);
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] perms, int[] res) {
        super.onRequestPermissionsResult(req, perms, res);
        String st = res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED ? "granted" : "denied";
        web.evaluateJavascript("window.onNotifPerm&&onNotifPerm('" + st + "')", null);
    }

    /* ---------- Files: newest from GitHub, then the saved copy, then the copy in the APK ---------- */

    private WebResourceResponse serve(String path) {
        if (path.isEmpty()) path = "index.html";
        if (path.contains("..")) return notFound();
        byte[] b;
        if (path.equals("index.html") || path.equals("version.json")) {
            b = download(path, 3500);
            if (b != null) {
                writeFile(new File(getFilesDir(), "live/" + path), b);
                if (path.equals("index.html")) useBuild(readBuild(b));
            } else {
                b = readFile(new File(getFilesDir(), "live/" + path));
                String cached = path.equals("index.html") && b != null ? readBuild(b) : null;
                // A saved index.html is only used if its files were saved too or it is the APK's own version.
                if (cached != null && !cached.equals(bundledBuild) && !new File(getFilesDir(), "live/" + cached).isDirectory()) b = null;
                if (b != null && cached != null) useBuild(cached);
                if (b == null) {
                    b = readAsset(path);
                    if (path.equals("index.html")) useBuild(bundledBuild);
                }
            }
            return b == null ? notFound() : ok(path, b);
        }
        String build = currentBuild;
        if (build.equals(bundledBuild)) {
            b = readAsset(path);
            if (b == null) b = download(path, 8000);
        } else {
            File f = new File(getFilesDir(), "live/" + build + "/" + path);
            b = readFile(f);
            if (b == null) {
                b = download(path, 8000);
                if (b != null) writeFile(f, b);
            }
            if (b == null) b = readAsset(path);
        }
        return b == null ? notFound() : ok(path, b);
    }

    private void useBuild(String build) {
        if (build == null || build.isEmpty()) return;
        currentBuild = build;
        File live = new File(getFilesDir(), "live");
        File[] dirs = live.listFiles();
        if (dirs == null) return;
        for (File d : dirs) if (d.isDirectory() && !d.getName().equals(build)) deleteTree(d);
    }

    private static String readBuild(byte[] html) {
        if (html == null) return "";
        Matcher m = BUILD_RE.matcher(new String(html, 0, Math.min(html.length, 400000), StandardCharsets.UTF_8));
        return m.find() ? m.group(1) : "";
    }

    private byte[] download(String path, int timeout) {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(LIVE + path).openConnection();
            c.setConnectTimeout(timeout);
            c.setReadTimeout(timeout * 2);
            c.setUseCaches(false);
            if (c.getResponseCode() != 200) return null;
            try (InputStream in = c.getInputStream()) { return readAll(in); }
        } catch (Exception e) {
            return null;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    private byte[] readAsset(String path) {
        try (InputStream in = getAssets().open("web/" + path)) { return readAll(in); } catch (Exception e) { return null; }
    }

    private static byte[] readFile(File f) {
        if (!f.isFile()) return null;
        try (InputStream in = new FileInputStream(f)) { return readAll(in); } catch (Exception e) { return null; }
    }

    private static void writeFile(File f, byte[] b) {
        try {
            File dir = f.getParentFile();
            if (dir != null) dir.mkdirs();
            File tmp = new File(f.getPath() + ".tmp");
            try (OutputStream o = new FileOutputStream(tmp)) { o.write(b); }
            if (!tmp.renameTo(f)) tmp.delete();
        } catch (Exception ignored) { }
    }

    private static void deleteTree(File f) {
        File[] k = f.listFiles();
        if (k != null) for (File x : k) deleteTree(x);
        f.delete();
    }

    private static byte[] readAll(InputStream in) throws java.io.IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        int n;
        while ((n = in.read(buf)) > 0) o.write(buf, 0, n);
        return o.toByteArray();
    }

    private static final Map<String, String> MIME = new HashMap<>();
    static {
        MIME.put("html", "text/html"); MIME.put("js", "text/javascript"); MIME.put("css", "text/css");
        MIME.put("json", "application/json"); MIME.put("webmanifest", "application/manifest+json");
        MIME.put("webp", "image/webp"); MIME.put("png", "image/png"); MIME.put("jpg", "image/jpeg");
        MIME.put("svg", "image/svg+xml"); MIME.put("woff2", "font/woff2");
    }

    private static WebResourceResponse ok(String path, byte[] b) {
        String ext = path.substring(path.lastIndexOf('.') + 1).toLowerCase();
        String mime = MIME.containsKey(ext) ? MIME.get(ext) : "application/octet-stream";
        boolean text = mime.startsWith("text/") || mime.contains("json") || mime.contains("svg");
        WebResourceResponse r = new WebResourceResponse(mime, text ? "utf-8" : null, new ByteArrayInputStream(b));
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-cache");
        h.put("Access-Control-Allow-Origin", "*");
        r.setResponseHeaders(h);
        return r;
    }

    private static WebResourceResponse notFound() {
        WebResourceResponse r = new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
        r.setStatusCodeAndReasonPhrase(404, "Not Found");
        return r;
    }

    private String versionName() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return "1"; }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != PICK || pick == null) return;
        Uri u = res == RESULT_OK && data != null ? data.getData() : null;
        pick.onReceiveValue(u == null ? null : new Uri[]{u});
        pick = null;
    }

    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

    /** Back: the app closes what is open and steps back to Idag; it is left only from Idag. */
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(function(){try{return typeof appBack==='function'&&appBack()}catch(e){return false}})()", v -> {
            if (!"true".equals(v)) super.onBackPressed();
        });
    }

    private class Bridge {
        @JavascriptInterface
        public void setAlarms(String json) { Alarms.set(MainActivity.this, json); }

        @JavascriptInterface
        public String notifPermission() {
            if (Build.VERSION.SDK_INT < 33) return "granted";
            if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) return "granted";
            return shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS) ? "ask" : "unknown";
        }

        @JavascriptInterface
        public void requestNotif() {
            if (Build.VERSION.SDK_INT < 33) { runOnUiThread(() -> web.evaluateJavascript("window.onNotifPerm&&onNotifPerm('granted')", null)); return; }
            runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 3));
        }

        @JavascriptInterface
        public void testNotif() { Alarms.show(MainActivity.this, "test", "Så här ser en påminnelse ut", "Bäbiskoll påminner dig även när appen är stängd.", "h"); }

        @JavascriptInterface
        public void openNotifSettings() {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(android.provider.Settings.EXTRA_APP_PACKAGE, getPackageName());
                    startActivity(i);
                } catch (Exception ignored) { }
            });
        }

        @JavascriptInterface
        public void setBars(final String color, final boolean light) {
            runOnUiThread(() -> {
                try {
                    int c = Color.parseColor(color);
                    getWindow().setStatusBarColor(c);
                    View d = getWindow().getDecorView();
                    d.setBackgroundColor(c);
                    int f = d.getSystemUiVisibility();
                    f = light ? (f | View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR) : (f & ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
                    if (Build.VERSION.SDK_INT >= 26) {
                        getWindow().setNavigationBarColor(c);
                        f = light ? (f | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR) : (f & ~View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
                    }
                    d.setSystemUiVisibility(f);
                } catch (Exception ignored) { }
            });
        }

        /** Saves a file (report, calendar file) to Downloads and opens it. */
        @JavascriptInterface
        public boolean saveFile(String name, String mime, String b64) {
            try {
                byte[] data = Base64.decode(b64, Base64.DEFAULT);
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.Downloads.DISPLAY_NAME, name);
                    v.put(MediaStore.Downloads.MIME_TYPE, mime);
                    final Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                    if (uri == null) return false;
                    try (OutputStream o = getContentResolver().openOutputStream(uri)) { o.write(data); }
                    runOnUiThread(() -> {
                        try {
                            startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(uri, mime).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
                        } catch (ActivityNotFoundException e) {
                            Toast.makeText(MainActivity.this, "Sparad i Hämtade filer: " + name, Toast.LENGTH_LONG).show();
                        }
                    });
                } else {
                    final File f = new File(getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), name);
                    try (FileOutputStream o = new FileOutputStream(f)) { o.write(data); }
                    runOnUiThread(() -> Toast.makeText(MainActivity.this, "Sparad: " + f.getAbsolutePath(), Toast.LENGTH_LONG).show());
                }
                return true;
            } catch (Exception e) {
                return false;
            }
        }
    }
}
