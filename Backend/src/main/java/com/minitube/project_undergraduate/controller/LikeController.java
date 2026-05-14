package com.minitube.project_undergraduate.controller;

import com.minitube.project_undergraduate.service.LikeService;
import com.minitube.project_undergraduate.security.CustomUserDetails;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/likes")
public class LikeController {

    private final LikeService likeService;

    public LikeController(LikeService likeService) {
        this.likeService = likeService;
    }

    @PostMapping("/{videoId}")
    public ResponseEntity<?> toggleLike(
            @PathVariable Long videoId,
            @AuthenticationPrincipal CustomUserDetails customUserDetails
    ) {
        return ResponseEntity.ok(likeService.toggleLike(videoId, customUserDetails.getUser()));
    }

    @GetMapping("/{videoId}")
    public ResponseEntity<?> getLikes(
            @PathVariable Long videoId,
            @AuthenticationPrincipal CustomUserDetails customUserDetails
    ) {
        return ResponseEntity.ok(likeService.getLikeInfo(
                videoId, customUserDetails != null ? customUserDetails.getUser() : null
        ));
    }
}
