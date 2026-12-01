package org.example.translatorservice;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.net.http.HttpTimeoutException;
public class geminiservice {

    private static final String[] MODELS = {
            "gemini-3.8-flash",
            "gemini-3.7-flash",
            "gemini-3.6-flash",
            "gemini-3.5-flash-lite"
    };

    private static final int MAX_ATTEMPTS = 2;

    public String translate(String text) throws IOException, InterruptedException {
        if (text == null || text.isBlank()) {
            throw new IllegalArgumentException("The 'text' field must not be empty.");
        }

        String apiKey = System.getenv("GEMINI_API_KEY");
        if (apiKey == null || apiKey.isBlank()) {
            throw new IOException("Environment variable GEMINI_API_KEY is not set.");
        }

        String prompt = "Translate this text into natural Moroccan Darija (return only the translation): " + text;

        String escapedPrompt = prompt
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "");

        String jsonBody = """
                {
                  "contents": [
                    {
                      "parts": [
                        { "text": "%s" }
                      ]
                    }
                  ]
                }
                """.formatted(escapedPrompt);

        HttpClient client = HttpClient.newBuilder()
                .connectTimeout(java.time.Duration.ofSeconds(10)).build();;
        String lastError = "";

        for (String model : MODELS) {
            String url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent";
            for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
                HttpRequest request = HttpRequest.newBuilder()
                        .uri(URI.create(url))
                        .timeout(java.time.Duration.ofSeconds(40))
                        .header("Content-Type", "application/json")
                        .header("x-goog-api-key", apiKey)
                        .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                        .build();
                HttpResponse<String> response;
                try {
                    response = client.send(request, HttpResponse.BodyHandlers.ofString());
                } catch (HttpTimeoutException e) {
                    lastError = "Timeout with model " + model;
                    break; // passe directement au modèle suivant
                }

                if (response.statusCode() >= 200 && response.statusCode() < 300) {
                    return extractTextFromGeminiResponse(response.body());
                }

                lastError = "Gemini API HTTP " + response.statusCode() + ": " + response.body();

                if ((response.statusCode() == 503 || response.statusCode() == 429) && attempt < MAX_ATTEMPTS) {
                    Thread.sleep(1000L * attempt);
                } else {
                    break;
                }
                if (response.statusCode() >= 200 && response.statusCode() < 300) {
                    return extractTextFromGeminiResponse(response.body());
                }

                lastError = "Gemini API HTTP " + response.statusCode() + ": " + response.body();

                if ((response.statusCode() == 503 || response.statusCode() == 429) && attempt < MAX_ATTEMPTS) {
                    Thread.sleep(1000L * attempt);
                } else {
                    break;
                }
            }
        }

        throw new IOException(lastError);
    }

    private String extractTextFromGeminiResponse(String json) {
        Matcher matcher = Pattern.compile("\"text\"\\s*:\\s*\"((?:\\\\.|[^\"])*)\"").matcher(json);
        if (matcher.find()) {
            String raw = matcher.group(1);
            return raw
                    .replace("\\n", "\n")
                    .replace("\\r", "")
                    .replace("\\t", "\t")
                    .replace("\\\"", "\"")
                    .replace("\\\\", "\\");
        }
        return json;
    }
}