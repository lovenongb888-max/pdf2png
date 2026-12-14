package com.pdf2png.reader;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import java.util.ArrayList;

public class MainActivity extends BridgeActivity {
    private String pendingPdfUri = null;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        captureIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        captureIntent(intent);
    }

    private void captureIntent(Intent intent) {
        if (intent == null) return;
        Uri uri = intent.getData();
        if (uri == null && Intent.ACTION_SEND.equals(intent.getAction())) {
            Object stream = intent.getParcelableExtra(Intent.EXTRA_STREAM);
            if (stream instanceof Uri) uri = (Uri) stream;
        }
        if (uri != null) {
            pendingPdfUri = uri.toString();
            dispatchPdfWhenReady();
        }
        if (Intent.ACTION_SEND_MULTIPLE.equals(intent.getAction())) {
            ArrayList<Uri> uris = intent.getParcelableArrayListExtra(Intent.EXTRA_STREAM);
            if (uris != null && !uris.isEmpty()) {
                pendingPdfUri = uris.get(0).toString();
                dispatchPdfWhenReady();
            }
        }
    }

    private void dispatchPdfWhenReady() {
        if (getBridge() == null || pendingPdfUri == null) return;
        final String uri = pendingPdfUri;
        getBridge().getWebView().post(() -> {
            String safe = org.json.JSONObject.quote(uri);
            getBridge().getWebView().evaluateJavascript(
                "window.dispatchEvent(new CustomEvent('pdf2png:open-uri',{detail:" + safe + "}))",
                null
            );
        });
    }
}
