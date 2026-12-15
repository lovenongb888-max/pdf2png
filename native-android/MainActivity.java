package com.pdf2png.reader;

import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.OpenableColumns;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.util.UUID;

public class MainActivity extends BridgeActivity {
    private static final long MAX_PDF_BYTES = 50L * 1024L * 1024L;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private String pendingPath;
    private String pendingName;
    private String pendingError;
    private int dispatchAttempts;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        receiveIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        receiveIntent(intent);
    }

    private void receiveIntent(Intent intent) {
        if (intent == null) return;
        Uri uri = intent.getData();
        if (uri == null && Intent.ACTION_SEND.equals(intent.getAction())) {
            Object stream = intent.getParcelableExtra(Intent.EXTRA_STREAM);
            if (stream instanceof Uri) uri = (Uri) stream;
        }
        if (uri == null && intent.getClipData() != null && intent.getClipData().getItemCount() > 0) {
            uri = intent.getClipData().getItemAt(0).getUri();
        }
        if (uri == null && Intent.ACTION_SEND_MULTIPLE.equals(intent.getAction())) {
            java.util.ArrayList<Uri> streams = intent.getParcelableArrayListExtra(Intent.EXTRA_STREAM);
            if (streams != null && !streams.isEmpty()) uri = streams.get(0);
        }
        if (uri == null) return;
        try {
            copyPdfToPrivateCache(uri);
            dispatchAttempts = 0;
            dispatchWhenReady();
        } catch (Exception ex) {
            pendingPath = null;
            pendingName = null;
            pendingError = ex.getMessage() == null ? "ไม่สามารถเปิดไฟล์ PDF ได้" : ex.getMessage();
            dispatchAttempts = 0;
            dispatchWhenReady();
        }
    }

    private void copyPdfToPrivateCache(Uri uri) throws Exception {
        String displayName = "document.pdf";
        Cursor cursor = getContentResolver().query(uri, null, null, null, null);
        if (cursor != null) {
            try {
                int nameIndex = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                if (cursor.moveToFirst() && nameIndex >= 0) {
                    String candidate = cursor.getString(nameIndex);
                    if (candidate != null && !candidate.trim().isEmpty()) displayName = candidate;
                }
            } finally {
                cursor.close();
            }
        }
        if (!displayName.toLowerCase(java.util.Locale.ROOT).endsWith(".pdf")) displayName += ".pdf";
        displayName = displayName.replaceAll("[\\\\/:*?\"<>|]", "_");

        File target = new File(getCacheDir(), "incoming-" + UUID.randomUUID() + ".pdf");
        long total = 0;
        try (InputStream input = getContentResolver().openInputStream(uri);
             FileOutputStream output = new FileOutputStream(target)) {
            if (input == null) throw new IllegalStateException("แอปต้นทางไม่อนุญาตให้อ่านไฟล์นี้");
            byte[] buffer = new byte[64 * 1024];
            int read;
            while ((read = input.read(buffer)) != -1) {
                total += read;
                if (total > MAX_PDF_BYTES) {
                    output.close();
                    target.delete();
                    throw new IllegalArgumentException("ไฟล์ PDF มีขนาดเกิน 50 MB");
                }
                output.write(buffer, 0, read);
            }
        }
        pendingPath = target.getAbsolutePath();
        pendingName = displayName;
        pendingError = null;
    }

    private void dispatchWhenReady() {
        if (getBridge() == null) return;
        WebView webView = getBridge().getWebView();
        if (webView == null) return;
        webView.post(() -> webView.evaluateJavascript(
            "(function(){return document.readyState==='complete' && window.__pdf2pngReady===true})()",
            value -> {
                if ("true".equals(value)) {
                    String detail = "{\"path\":" + JSONObject.quote(pendingPath == null ? "" : pendingPath)
                        + ",\"name\":" + JSONObject.quote(pendingName == null ? "" : pendingName)
                        + ",\"error\":" + JSONObject.quote(pendingError == null ? "" : pendingError) + "}";
                    webView.evaluateJavascript(
                        "window.dispatchEvent(new CustomEvent('pdf2png:open-file',{detail:" + detail + "}))",
                        null
                    );
                    pendingPath = null;
                    pendingName = null;
                    pendingError = null;
                } else if (dispatchAttempts++ < 80) {
                    handler.postDelayed(this::dispatchWhenReady, 250);
                }
            }
        ));
    }
}
