package com.minitube.project_undergraduate.repository;

import com.minitube.project_undergraduate.model.Like;
import com.minitube.project_undergraduate.model.User;
import com.minitube.project_undergraduate.model.Video;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LikeRepository extends JpaRepository<Like, Long> {
    long countByVideo(Video video);
    Optional<Like> findByUserAndVideo(User user, Video video);
    boolean existsByUserAndVideo(User user, Video video);
}