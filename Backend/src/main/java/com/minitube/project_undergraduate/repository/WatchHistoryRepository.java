package com.minitube.project_undergraduate.repository;

import com.minitube.project_undergraduate.model.User;
import com.minitube.project_undergraduate.model.WatchHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WatchHistoryRepository extends JpaRepository<WatchHistory, Long> {

    List<WatchHistory> findByUser(User user);
}
