package com.minitube.project_undergraduate.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class WatchHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne
    @JoinColumn(name = "video_id", nullable = false)
    private Video video;

    private LocalDateTime watchedAt;

    // Getters & Setters

    public Long getId() { return id; }

    public User getUser() { return user; }

    public void setUser(User user) { this.user = user; }

    public Video getVideo() { return video; }

    public void setVideo(Video video) { this.video = video; }

    public LocalDateTime getWatchedAt() { return watchedAt; }

    public void setWatchedAt(LocalDateTime watchedAt) { this.watchedAt = watchedAt; }
}