package com.minitube.project_undergraduate.service;

import com.minitube.project_undergraduate.model.Notification;
import com.minitube.project_undergraduate.model.User;
import com.minitube.project_undergraduate.repository.NotificationRepository;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public void createNotification(User recipient, String message, String type, Long relatedVideoId) {
        if (recipient == null) return;
        notificationRepository.save(new Notification(recipient, message, type, relatedVideoId));
    }

    public List<Map<String, Object>> getUserNotifications(User user) {
        return notificationRepository.findByUserOrderByCreatedAtDesc(user).stream()
            .map(n -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("id", n.getId());
                m.put("message", n.getMessage());
                m.put("type", n.getType());
                m.put("read", n.isRead());
                m.put("relatedVideoId", n.getRelatedVideoId());
                m.put("createdAt", n.getCreatedAt());
                return m;
            })
            .collect(Collectors.toList());
    }

    public long getUnreadCount(User user) {
        return notificationRepository.countByUserAndReadFalse(user);
    }

    public void markAsRead(Long notificationId, User user) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            if (n.getUser().getId().equals(user.getId())) {
                n.setRead(true);
                notificationRepository.save(n);
            }
        });
    }

    public void markAllAsRead(User user) {
        List<Notification> all = notificationRepository.findByUserOrderByCreatedAtDesc(user);
        all.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(all);
    }
}
