package com.minitube.project_undergraduate.controller;

import com.minitube.project_undergraduate.model.WatchHistory;
import com.minitube.project_undergraduate.service.WatchHistoryService;
import com.minitube.project_undergraduate.security.CustomUserDetails;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/history")
public class WatchHistoryController {

    private final WatchHistoryService watchHistoryService;

    public WatchHistoryController(WatchHistoryService watchHistoryService) {
        this.watchHistoryService = watchHistoryService;
    }

    @PostMapping("/{videoId}")
    public WatchHistory addToHistory(
            @PathVariable Long videoId,
            @AuthenticationPrincipal CustomUserDetails customUserDetails) {
        return watchHistoryService.addToHistory(videoId, customUserDetails.getUser());
    }

    @GetMapping
    public List<WatchHistory> getMyHistory(
            @AuthenticationPrincipal CustomUserDetails customUserDetails) {
        return watchHistoryService.getUserHistory(customUserDetails.getUser());
    }

    @DeleteMapping("/{historyId}")
    public void deleteHistory(
            @PathVariable Long historyId,
            @AuthenticationPrincipal CustomUserDetails customUserDetails) {
        watchHistoryService.deleteHistory(historyId, customUserDetails.getUser());
    }
}
