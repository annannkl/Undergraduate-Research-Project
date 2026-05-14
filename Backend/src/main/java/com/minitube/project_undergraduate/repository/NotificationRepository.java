package com.minitube.project_undergraduate.repository;

import com.minitube.project_undergraduate.model.Notification;
import com.minitube.project_undergraduate.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByUserOrderByCreatedAtDesc(User user);
    long countByUserAndReadFalse(User user);
}
