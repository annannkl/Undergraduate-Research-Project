package com.minitube.project_undergraduate.controller;

import com.minitube.project_undergraduate.model.User;
import com.minitube.project_undergraduate.service.FollowService;
import com.minitube.project_undergraduate.security.CustomUserDetails;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/follow")
public class FollowController {

    private final FollowService followService;

    public FollowController(FollowService followService) {
        this.followService = followService;
    }

    @PostMapping("/{userId}")
    public ResponseEntity<?> toggleFollow(
            @PathVariable Long userId,
            @AuthenticationPrincipal CustomUserDetails customUserDetails) {
        if (customUserDetails == null) {
            return ResponseEntity.status(401).body(Map.of("message", "Login to follow."));
        }
        Map<String, Object> result = followService.toggleFollow(customUserDetails.getUser(), userId);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{userId}/info")
    public ResponseEntity<?> getFollowInfo(
            @PathVariable Long userId,
            @AuthenticationPrincipal CustomUserDetails customUserDetails) {
        User currentUser = customUserDetails != null ? customUserDetails.getUser() : null;
        return ResponseEntity.ok(followService.getFollowInfo(userId, currentUser));
    }
}
