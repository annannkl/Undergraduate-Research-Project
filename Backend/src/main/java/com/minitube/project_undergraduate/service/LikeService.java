package com.minitube.project_undergraduate.service;

import com.minitube.project_undergraduate.model.Like;
import com.minitube.project_undergraduate.model.User;
import com.minitube.project_undergraduate.model.Video;
import com.minitube.project_undergraduate.repository.LikeRepository;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Optional;

@Service
public class LikeService {

    private final LikeRepository likeRepository;
    private final VideoService videoService;
    private final NotificationService notificationService;

    public LikeService(LikeRepository likeRepository, VideoService videoService,
                       @Lazy NotificationService notificationService) {
        this.likeRepository = likeRepository;
        this.videoService = videoService;
        this.notificationService = notificationService;
    }

    public Map<String, Object> toggleLike(Long videoId, User user) {
        Video video = videoService.getVideoById(videoId);
        Optional<Like> existing = likeRepository.findByUserAndVideo(user, video);

        if (existing.isPresent()) {
            likeRepository.delete(existing.get());
            return Map.of("liked", false, "likes", likeRepository.countByVideo(video));
        } else {
            Like like = new Like();
            like.setUser(user);
            like.setVideo(video);
            likeRepository.save(like);

            User owner = video.getUploadedBy();
            if (owner != null && !owner.getId().equals(user.getId())) {
                notificationService.createNotification(
                    owner,
                    user.getUsername() + " liked your video \"" + video.getTitle() + "\"",
                    "LIKE",
                    video.getId()
                );
            }

            return Map.of("liked", true, "likes", likeRepository.countByVideo(video));
        }
    }

    public Map<String, Object> getLikeInfo(Long videoId, User user) {
        Video video = videoService.getVideoById(videoId);
        long count = likeRepository.countByVideo(video);
        boolean liked = user != null && likeRepository.existsByUserAndVideo(user, video);
        return Map.of("likes", count, "liked", liked);
    }

    public long count() { return likeRepository.count(); }
}
