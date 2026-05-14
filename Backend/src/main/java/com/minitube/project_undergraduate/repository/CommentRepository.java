package com.minitube.project_undergraduate.repository;

import com.minitube.project_undergraduate.model.Comment;
import com.minitube.project_undergraduate.model.Video;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByVideoOrderByCreatedAtDesc(Video video);
    List<Comment> findByParentIdOrderByCreatedAtAsc(Long parentId);
}
