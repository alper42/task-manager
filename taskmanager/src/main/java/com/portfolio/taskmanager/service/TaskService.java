package com.portfolio.taskmanager.service;

import com.portfolio.taskmanager.dto.TaskDto;
import com.portfolio.taskmanager.model.Task;
import com.portfolio.taskmanager.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor  // Lombok: Konstruktor für alle final-Felder (= Dependency Injection)
public class TaskService {

    private final TaskRepository taskRepository;
    private final AiService aiService;

    public List<TaskDto.Response> getAllTasks() {
        return taskRepository.findAll()
            .stream()
            .map(TaskDto.Response::from)  // Method Reference (wie Lambda, aber kürzer)
            .collect(Collectors.toList());
    }

    public TaskDto.Response getTaskById(Long id) {
        Task task = taskRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Task nicht gefunden: " + id));
        return TaskDto.Response.from(task);
    }

    public TaskDto.Response createTask(TaskDto.Request request) {
        Task task = new Task();
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setStatus(Task.TaskStatus.OPEN);

        // Priorität setzen (manuell oder KI-Vorschlag holen)
        if (request.getPriority() != null) {
            task.setPriority(request.getPriority());
        }

        // KI-Analyse asynchron – schlägt Priorität vor
        String aiSuggestion = aiService.suggestPriority(
            request.getTitle(),
            request.getDescription()
        );
        task.setAiSuggestion(aiSuggestion);
        log.info("KI-Vorschlag für '{}': {}", request.getTitle(), aiSuggestion);

        Task saved = taskRepository.save(task);
        return TaskDto.Response.from(saved);
    }

    public TaskDto.Response updateTask(Long id, TaskDto.Request request) {
        Task task = taskRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Task nicht gefunden: " + id));

        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());

        if (request.getPriority() != null) task.setPriority(request.getPriority());
        if (request.getStatus() != null) task.setStatus(request.getStatus());

        Task updated = taskRepository.save(task);
        return TaskDto.Response.from(updated);
    }

    public void deleteTask(Long id) {
        if (!taskRepository.existsById(id)) {
            throw new RuntimeException("Task nicht gefunden: " + id);
        }
        taskRepository.deleteById(id);
    }

    public List<TaskDto.Response> getTasksByStatus(Task.TaskStatus status) {
        return taskRepository.findByStatus(status)
            .stream()
            .map(TaskDto.Response::from)
            .collect(Collectors.toList());
    }

    // KI neu analysieren lassen
    public TaskDto.Response reanalyzeWithAi(Long id) {
        Task task = taskRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Task nicht gefunden: " + id));

        String suggestion = aiService.suggestPriority(task.getTitle(), task.getDescription());
        task.setAiSuggestion(suggestion);

        return TaskDto.Response.from(taskRepository.save(task));
    }
}
