package com.minitube.project_undergraduate.repository;

import com.minitube.project_undergraduate.model.Video;
import com.minitube.project_undergraduate.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface VideoRepository extends JpaRepository<Video, Long> {
    List<Video> findByUploadedBy(User user);
    List<Video> findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCase(String title, String description);
    Page<Video> findAll(Pageable pageable);
    List<Video> findByCategoryIgnoreCase(String category);
    Page<Video> findAllByOrderByViewsDesc(Pageable pageable);

    @Query("SELECT DISTINCT v.category FROM Video v WHERE v.category IS NOT NULL AND v.category <> ''")
    List<String> findDistinctCategories();
}
