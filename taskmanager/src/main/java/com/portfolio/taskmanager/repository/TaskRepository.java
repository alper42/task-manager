package com.portfolio.taskmanager.repository;

import com.portfolio.taskmanager.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

// JpaRepository gibt dir gratis: findAll, findById, save, delete, etc.
// Wie ein DbContext in C# EF Core, aber noch einfacher
@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    // Spring generiert die SQL automatisch aus dem Methodennamen!
    List<Task> findByStatus(Task.TaskStatus status);

    List<Task> findByPriority(Task.Priority priority);

    List<Task> findByStatusOrderByCreatedAtDesc(Task.TaskStatus status);
}
