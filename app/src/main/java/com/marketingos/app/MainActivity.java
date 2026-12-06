package com.marketingos.app;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    private WebView web;
    private static final String URL = "http://localhost:8000";
    private static final String OFFLINE =
        "<html><body style='background:#0b1020;color:#e8ebff;font-family:sans-serif;padding:24px'>"
      + "<h2>MARKETING OS server is not running</h2>"
      + "<p>1. Open Termux<br>2. Type: <b>cd ~/marketing-os &amp;&amp; bash run.sh</b><br>3. Come back and tap Retry.</p>"
      + "<p><a style='color:#38bdf8' href='" + URL + "'>Retry</a></p></body></html>";

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setStatusBarColor(0xFF0B1020);
        getWindow().setNavigationBarColor(0xFF0B1020);
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) v.loadDataWithBaseURL(URL, OFFLINE, "text/html", "utf-8", null);
            }
        });
        web.loadUrl(URL);
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }
}
