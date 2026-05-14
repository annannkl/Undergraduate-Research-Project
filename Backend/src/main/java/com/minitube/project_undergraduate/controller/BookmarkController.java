package com.minitube.project_undergraduate.controller;

import com.minitube.project_undergraduate.model.Bookmark;
import com.minitube.project_undergraduate.service.BookmarkService;
import com.minitube.project_undergraduate.security.CustomUserDetails;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookmarks")
public class BookmarkController {

    private final BookmarkService bookmarkService;

    public BookmarkController(BookmarkService bookmarkService) {
        this.bookmarkService = bookmarkService;
    }

    @GetMapping
    public List<Bookmark> getUserBookmarks(@AuthenticationPrincipal CustomUserDetails customUserDetails) {
        return bookmarkService.getUserBookmarks(customUserDetails.getUser());
    }

    @PostMapping
    public Bookmark addBookmark(@AuthenticationPrincipal CustomUserDetails customUserDetails,
                                @RequestParam Long videoId) {
        return bookmarkService.addBookmark(customUserDetails.getUser(), videoId);
    }

    @DeleteMapping("/{id}")
    public void removeBookmark(@AuthenticationPrincipal CustomUserDetails customUserDetails,
                               @PathVariable Long id) {
        bookmarkService.removeBookmark(id, customUserDetails.getUser());
    }
}
