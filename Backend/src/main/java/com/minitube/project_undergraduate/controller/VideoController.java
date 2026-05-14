package com.minitube.project_undergraduate.controller;

import com.minitube.project_undergraduate.model.Video;
import com.minitube.project_undergraduate.service.VideoService;
import com.minitube.project_undergraduate.security.CustomUserDetails;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/videos")
public class VideoController {

    private final VideoService videoService;

    public VideoController(VideoService videoService) {
        this.videoService = videoService;
    }

    @GetMapping
    public Page<Video> getAllVideos(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return videoService.getAllVideos(page, size);
    }

    @GetMapping("/trending")
    public List<Video> getTrending(@RequestParam(defaultValue = "10") int limit) {
        return videoService.getTrendingVideos(limit);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Video> getVideoById(@PathVariable Long id) {
        return ResponseEntity.ok(videoService.getVideoById(id));
    }

    @PostMapping
    public Video createVideo(@RequestBody Video video,
            @AuthenticationPrincipal CustomUserDetails customUserDetails) {
        return videoService.createVideo(video, customUserDetails.getUser());
    }

    @GetMapping("/my")
    public List<Video> getMyVideos(@AuthenticationPrincipal CustomUserDetails customUserDetails) {
        return videoService.getVideosByUser(customUserDetails.getUser());
    }

    @PostMapping("/{id}/view")
    public ResponseEntity<?> incrementView(@PathVariable Long id) {
        Video video = videoService.incrementViews(id);
        return ResponseEntity.ok(Map.of("views", video.getViews()));
    }

    @GetMapping("/search")
    public List<Video> searchVideos(@RequestParam String query) {
        return videoService.searchVideos(query);
    }

    @GetMapping("/category/{category}")
    public List<Video> getVideosByCategory(@PathVariable String category) {
        return videoService.getVideosByCategory(category);
    }

    @GetMapping("/categories")
    public List<String> getAllCategories() {
        return videoService.getAllCategories();
    }
}
