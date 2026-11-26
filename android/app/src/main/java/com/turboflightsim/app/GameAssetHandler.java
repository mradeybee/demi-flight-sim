package com.turboflightsim.app;

import android.content.res.AssetManager;
import android.webkit.WebResourceResponse;
import androidx.webkit.WebViewAssetLoader;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Collections;
import java.util.Locale;

/** Serves the packaged game at https://appassets.androidplatform.net so ES modules work. */
final class GameAssetHandler implements WebViewAssetLoader.PathHandler {
    private final AssetManager assets;

    GameAssetHandler(AssetManager assets) {
        this.assets = assets;
    }

    @Override
    public WebResourceResponse handle(String path) {
        String assetPath = normalize(path);
        if (assetPath == null) return notFound();
        try {
            InputStream stream = assets.open(assetPath, AssetManager.ACCESS_STREAMING);
            String mime = mime(assetPath);
            return new WebResourceResponse(mime, charset(mime), stream);
        } catch (IOException error) {
            return notFound();
        }
    }

    private static String normalize(String path) {
        if (path == null || path.isEmpty()) return null;
        String cleaned = path;
        int query = cleaned.indexOf('?');
        if (query >= 0) cleaned = cleaned.substring(0, query);
        int hash = cleaned.indexOf('#');
        if (hash >= 0) cleaned = cleaned.substring(0, hash);
        while (cleaned.startsWith("/")) cleaned = cleaned.substring(1);
        if (cleaned.isEmpty() || cleaned.contains("..") || cleaned.contains("\\") || cleaned.contains("//")) {
            return null;
        }
        return cleaned;
    }

    private static WebResourceResponse notFound() {
        return new WebResourceResponse(
                "text/plain",
                "utf-8",
                404,
                "Not Found",
                Collections.emptyMap(),
                new ByteArrayInputStream(new byte[0]));
    }

    private static String mime(String path) {
        String lower = path.toLowerCase(Locale.US);
        if (lower.endsWith(".html")) return "text/html";
        if (lower.endsWith(".js") || lower.endsWith(".mjs")) return "text/javascript";
        if (lower.endsWith(".css")) return "text/css";
        if (lower.endsWith(".json")) return "application/json";
        if (lower.endsWith(".glb")) return "model/gltf-binary";
        if (lower.endsWith(".gltf")) return "model/gltf+json";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".webp")) return "image/webp";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".wasm")) return "application/wasm";
        if (lower.endsWith(".txt")) return "text/plain";
        if (lower.endsWith(".ico")) return "image/x-icon";
        return "application/octet-stream";
    }

    private static String charset(String mime) {
        if (mime.startsWith("text/") || "application/json".equals(mime) || "image/svg+xml".equals(mime)) {
            return "utf-8";
        }
        return null;
    }
}
