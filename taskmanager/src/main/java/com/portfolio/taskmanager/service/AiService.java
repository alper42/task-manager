package com.portfolio.taskmanager.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.List;
import java.util.Map;

// KI-Service: ruft Ollama (lokal) oder OpenAI auf
// Genau wie dein Fahrplan-Agent, nur jetzt in Java!
@Service
@Slf4j  // Lombok: gibt uns log.info(), log.error(), etc.
@RequiredArgsConstructor
public class AiService {

    private final WebClient.Builder webClientBuilder;

    @Value("${ai.ollama.url:http://localhost:11434}")
    private String ollamaUrl;

    @Value("${ai.ollama.model:llama3}")
    private String model;

    @Value("${ai.enabled:true}")
    private boolean aiEnabled;

    /**
     * Analysiert eine Task und schlägt eine Priorität vor.
     * Gibt null zurück wenn KI nicht verfügbar (Fallback).
     */
    public String suggestPriority(String title, String description) {
        if (!aiEnabled) {
            return fallbackSuggestion(title);
        }

        try {
            String prompt = buildPrompt(title, description);
            return callOllama(prompt);
        } catch (Exception e) {
            log.warn("Ollama nicht erreichbar, nutze Fallback: {}", e.getMessage());
            return fallbackSuggestion(title);
        }
    }

    private String callOllama(String prompt) {
        // Ollama REST API (gleiche Logik wie dein Python-Agent mit Ollama!)
        Map<String, Object> requestBody = Map.of(
            "model", model,
            "prompt", prompt,
            "stream", false
        );

        WebClient client = webClientBuilder.baseUrl(ollamaUrl).build();

        Map response = client.post()
            .uri("/api/generate")
            .bodyValue(requestBody)
            .retrieve()
            .bodyToMono(Map.class)
            .timeout(java.time.Duration.ofSeconds(30))
            .block();

        if (response != null && response.containsKey("response")) {
            return response.get("response").toString().trim();
        }
        return null;
    }

    private String buildPrompt(String title, String description) {
        return String.format("""
            Du bist ein Aufgaben-Manager Assistent. Analysiere diese Aufgabe und schlage eine Priorität vor.
            
            Aufgabe: %s
            Beschreibung: %s
            
            Antworte NUR mit einer kurzen Empfehlung (max 2 Sätze):
            - Empfohlene Priorität: LOW / MEDIUM / HIGH / CRITICAL
            - Begründung in einem Satz
            """, title, description != null ? description : "Keine Beschreibung");
    }

    // Einfacher Fallback wenn Ollama nicht läuft
    private String fallbackSuggestion(String title) {
        String titleLower = title.toLowerCase();
        if (titleLower.contains("urgent") || titleLower.contains("kritisch") || titleLower.contains("sofort")) {
            return "KI-Fallback: Empfohlene Priorität CRITICAL – Schlüsselwort im Titel erkannt.";
        } else if (titleLower.contains("bug") || titleLower.contains("fehler") || titleLower.contains("fix")) {
            return "KI-Fallback: Empfohlene Priorität HIGH – Bug/Fehler sollten zeitnah behoben werden.";
        }
        return "KI-Fallback: Empfohlene Priorität MEDIUM – Keine besonderen Schlüsselwörter gefunden.";
    }
}
