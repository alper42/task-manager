package com.portfolio.taskmanager.dto;

import com.portfolio.taskmanager.model.Task;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDateTime;

// DTO = Data Transfer Object (wie ein ViewModel in C#)
// Trennt die API-Schnittstelle vom internen Datenmodell

public class TaskDto {

    // Request: Was der Client schickt (POST/PUT)
    @Data
    public static class Request {
        @NotBlank(message = "Titel ist Pflichtfeld")
        private String title;

        private String description;

        private Task.Priority priority;

        private Task.TaskStatus status;
    }

    // Response: Was wir zurückschicken
    @Data
    public static class Response {
        private Long id;
        private String title;
        private String description;
        private Task.TaskStatus status;
        private Task.Priority priority;
        private String aiSuggestion;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        // Statische Factory-Methode: Task → Response DTO
        public static Response from(Task task) {
            Response dto = new Response();
            dto.setId(task.getId());
            dto.setTitle(task.getTitle());
            dto.setDescription(task.getDescription());
            dto.setStatus(task.getStatus());
            dto.setPriority(task.getPriority());
            dto.setAiSuggestion(task.getAiSuggestion());
            dto.setCreatedAt(task.getCreatedAt());
            dto.setUpdatedAt(task.getUpdatedAt());
            return dto;
        }
    }
}
