package com.minitube.project_undergraduate.controller;

import com.minitube.project_undergraduate.model.User;
import com.minitube.project_undergraduate.model.Video;
import com.minitube.project_undergraduate.service.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserService userService;
    private final VideoService videoService;
    private final CommentService commentService;
    private final LikeService likeService;

    public AdminController(UserService userService,
                           VideoService videoService,
                           CommentService commentService,
                           LikeService likeService) {
        this.userService = userService;
        this.videoService = videoService;
        this.commentService = commentService;
        this.likeService = likeService;
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        return ResponseEntity.ok(Map.of(
                "totalVideos", videoService.count(),
                "totalUsers", userService.count(),
                "totalComments", commentService.count(),
                "totalLikes", likeService.count()
        ));
    }

    @GetMapping("/users")
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    @GetMapping("/videos")
    public List<Video> getAllVideosForAdmin() {
        return videoService.getAllVideos(0, 1000).getContent();
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(Map.of("message", "User deleted successfully"));
    }

    @DeleteMapping("/videos/{id}")
    public ResponseEntity<?> deleteVideo(@PathVariable Long id) {
        videoService.deleteVideo(id);
        return ResponseEntity.ok(Map.of("message", "Video deleted successfully"));
    }

    @DeleteMapping("/comments/{id}")
    public ResponseEntity<?> deleteComment(@PathVariable Long id) {
        commentService.deleteComment(id);
        return ResponseEntity.ok(Map.of("message", "Comment deleted successfully"));
    }
}
