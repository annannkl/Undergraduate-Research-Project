package com.minitube.project_undergraduate.service;

import com.minitube.project_undergraduate.exception.ResourceNotFoundException;
import com.minitube.project_undergraduate.exception.UnauthorizedActionException;
import com.minitube.project_undergraduate.model.Comment;
import com.minitube.project_undergraduate.model.User;
import com.minitube.project_undergraduate.model.Video;
import com.minitube.project_undergraduate.repository.CommentRepository;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final VideoService videoService;
    private final NotificationService notificationService;

    public CommentService(CommentRepository commentRepository, VideoService videoService,
                          @Lazy NotificationService notificationService) {
        this.commentRepository = commentRepository;
        this.videoService = videoService;
        this.notificationService = notificationService;
    }

    public List<Comment> getCommentsForVideo(Long videoId) {
        Video video = videoService.getVideoById(videoId);
        return commentRepository.findByVideoOrderByCreatedAtDesc(video);
    }

    public Comment postComment(Long videoId, String content, User user, Long parentId) {
        if (content == null || content.trim().isEmpty())
            throw new IllegalArgumentException("Comment content cannot be empty.");
        if (content.trim().length() > 1000)
            throw new IllegalArgumentException("Comment must not exceed 1000 characters.");

        Video video = videoService.getVideoById(videoId);

        if (parentId != null && !commentRepository.existsById(parentId))
            throw new ResourceNotFoundException("Parent comment not found.");

        Comment comment = new Comment();
        comment.setContent(content.trim());
        comment.setUser(user);
        comment.setVideo(video);
        comment.setParentId(parentId);
        Comment saved = commentRepository.save(comment);

        User owner = video.getUploadedBy();
        if (owner != null && !owner.getId().equals(user.getId())) {
            notificationService.createNotification(
                owner,
                user.getUsername() + " commented on your video \"" + video.getTitle() + "\"",
                "COMMENT",
                video.getId()
            );
        }

        return saved;
    }

    public void deleteOwnComment(Long commentId, User user) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResourceNotFoundException("Comment not found with id: " + commentId));
        if (!comment.getUser().getId().equals(user.getId()))
            throw new UnauthorizedActionException("You can only delete your own comments.");
        commentRepository.delete(comment);
    }

    public void deleteComment(Long commentId) {
        if (!commentRepository.existsById(commentId))
            throw new ResourceNotFoundException("Comment not found with id: " + commentId);
        commentRepository.deleteById(commentId);
    }

    public long count() { return commentRepository.count(); }
}
