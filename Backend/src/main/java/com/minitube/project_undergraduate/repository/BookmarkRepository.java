package com.minitube.project_undergraduate.repository;

import com.minitube.project_undergraduate.model.Bookmark;
import com.minitube.project_undergraduate.model.User;
import com.minitube.project_undergraduate.model.Video;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BookmarkRepository extends JpaRepository<Bookmark, Long> {
    List<Bookmark> findByUserOrderByBookmarkedAtDesc(User user);
    Optional<Bookmark> findByUserAndVideo(User user, Video video);
}
