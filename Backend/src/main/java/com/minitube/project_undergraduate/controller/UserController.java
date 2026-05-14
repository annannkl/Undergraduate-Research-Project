package com.minitube.project_undergraduate.controller;

import com.minitube.project_undergraduate.model.User;
import com.minitube.project_undergraduate.service.UserService;
import com.minitube.project_undergraduate.service.VideoService;
import com.minitube.project_undergraduate.security.CustomUserDetails;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
public class UserController {

    private final UserService userService;
    private final VideoService videoService;

    public UserController(UserService userService, VideoService videoService) {
        this.userService = userService;
        this.videoService = videoService;
    }

    @GetMapping("/me")
    public Object getLoggedInUser(@AuthenticationPrincipal CustomUserDetails customUserDetails) {
        if (customUserDetails == null) return "Anonymous";
        return customUserDetails.getUser();
    }

    @GetMapping("/me/username")
    public String getUsername(@AuthenticationPrincipal CustomUserDetails customUserDetails) {
        if (customUserDetails == null) return "Anonymous";
        return customUserDetails.getUsername();
    }

    @PutMapping("/api/users/me")
    public ResponseEntity<?> updateProfile(
            @AuthenticationPrincipal CustomUserDetails customUserDetails,
            @RequestBody Map<String, String> body) {
        User updated = userService.updateProfile(
                customUserDetails.getUser(),
                body.get("email"),
                body.get("password"),
                body.get("bio")
        );
        return ResponseEntity.ok(Map.of("message", "Profile updated successfully.", "user", updated));
    }

    @GetMapping("/api/users/{id}")
    public ResponseEntity<?> getUserProfile(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }

    @GetMapping("/api/users/{id}/videos")
    public ResponseEntity<?> getUserVideos(@PathVariable Long id) {
        User user = userService.getUserById(id);
        return ResponseEntity.ok(videoService.getVideosByUser(user));
    }
}
