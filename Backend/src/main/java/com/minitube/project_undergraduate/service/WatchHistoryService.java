package com.minitube.project_undergraduate.service;

import com.minitube.project_undergraduate.exception.ResourceNotFoundException;
import com.minitube.project_undergraduate.exception.UnauthorizedActionException;
import com.minitube.project_undergraduate.model.User;
import com.minitube.project_undergraduate.model.Video;
import com.minitube.project_undergraduate.model.WatchHistory;
import com.minitube.project_undergraduate.repository.WatchHistoryRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class WatchHistoryService {

    private final WatchHistoryRepository watchHistoryRepository;
    private final VideoService videoService;

    public WatchHistoryService(WatchHistoryRepository watchHistoryRepository, VideoService videoService) {
        this.watchHistoryRepository = watchHistoryRepository;
        this.videoService = videoService;
    }

    public WatchHistory addToHistory(Long videoId, User user) {
        Video video = videoService.getVideoById(videoId);

        WatchHistory history = new WatchHistory();
        history.setUser(user);
        history.setVideo(video);
        history.setWatchedAt(LocalDateTime.now());

        return watchHistoryRepository.save(history);
    }

    public List<WatchHistory> getUserHistory(User user) {
        return watchHistoryRepository.findByUser(user);
    }

    public void deleteHistory(Long historyId, User user) {
        WatchHistory history = watchHistoryRepository.findById(historyId)
                .orElseThrow(() -> new ResourceNotFoundException("History entry not found"));

        if (!history.getUser().getId().equals(user.getId())) {
            throw new UnauthorizedActionException("Not authorized to delete this history entry.");
        }

        watchHistoryRepository.delete(history);
    }
}
