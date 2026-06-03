package com.portfolio.taskmanager.controller;

import com.portfolio.taskmanager.dto.TaskDto;
import com.portfolio.taskmanager.model.Task;
import com.portfolio.taskmanager.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")  // Erlaubt Frontend-Zugriff (CORS)
public class TaskController {

    private final TaskService taskService;

    // GET /api/tasks – alle Tasks
    @GetMapping
    public ResponseEntity<List<TaskDto.Response>> getAllTasks() {
        return ResponseEntity.ok(taskService.getAllTasks());
    }

    // GET /api/tasks/1 – einzelne Task
    @GetMapping("/{id}")
    public ResponseEntity<TaskDto.Response> getTaskById(@PathVariable Long id) {
        return ResponseEntity.ok(taskService.getTaskById(id));
    }

    // GET /api/tasks/status/OPEN – Tasks nach Status filtern
    @GetMapping("/status/{status}")
    public ResponseEntity<List<TaskDto.Response>> getByStatus(@PathVariable Task.TaskStatus status) {
        return ResponseEntity.ok(taskService.getTasksByStatus(status));
    }

    // POST /api/tasks – neue Task erstellen (mit KI-Analyse)
    @PostMapping
    public ResponseEntity<TaskDto.Response> createTask(@Valid @RequestBody TaskDto.Request request) {
        TaskDto.Response created = taskService.createTask(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    // PUT /api/tasks/1 – Task aktualisieren
    @PutMapping("/{id}")
    public ResponseEntity<TaskDto.Response> updateTask(
        @PathVariable Long id,
        @Valid @RequestBody TaskDto.Request request
    ) {
        return ResponseEntity.ok(taskService.updateTask(id, request));
    }

    // DELETE /api/tasks/1 – Task löschen
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id) {
        taskService.deleteTask(id);
        return ResponseEntity.noContent().build();
    }

    // POST /api/tasks/1/ai-analyze – KI neu analysieren
    @PostMapping("/{id}/ai-analyze")
    public ResponseEntity<TaskDto.Response> reanalyze(@PathVariable Long id) {
        return ResponseEntity.ok(taskService.reanalyzeWithAi(id));
    }
}
