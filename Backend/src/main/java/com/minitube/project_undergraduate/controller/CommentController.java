package com.minitube.project_undergraduate.controller;

import com.minitube.project_undergraduate.model.Comment;
import com.minitube.project_undergraduate.service.CommentService;
import com.minitube.project_undergraduate.security.CustomUserDetails;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/comments")
public class CommentController {

    private final CommentService commentService;

    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    @GetMapping("/{videoId}")
    public List<Comment> getComments(@PathVariable Long videoId) {
        return commentService.getCommentsForVideo(videoId);
    }

    @PostMapping("/{videoId}")
    public ResponseEntity<?> postComment(
            @PathVariable Long videoId,
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal CustomUserDetails customUserDetails) {
        if (customUserDetails == null) {
            return ResponseEntity.status(401).body(Map.of("message", "Login to comment."));
        }
        String content = (String) body.get("content");
        Long parentId = body.get("parentId") != null
                ? Long.valueOf(body.get("parentId").toString()) : null;
        Comment comment = commentService.postComment(videoId, content, customUserDetails.getUser(), parentId);
        return ResponseEntity.ok(comment);
    }

    @DeleteMapping("/{commentId}/delete")
    public ResponseEntity<?> deleteOwnComment(
            @PathVariable Long commentId,
            @AuthenticationPrincipal CustomUserDetails customUserDetails) {
        commentService.deleteOwnComment(commentId, customUserDetails.getUser());
        return ResponseEntity.ok(Map.of("message", "Comment deleted successfully."));
    }
}
