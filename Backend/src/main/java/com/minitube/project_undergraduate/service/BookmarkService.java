package com.minitube.project_undergraduate.service;

import com.minitube.project_undergraduate.exception.ResourceNotFoundException;
import com.minitube.project_undergraduate.exception.UnauthorizedActionException;
import com.minitube.project_undergraduate.model.Bookmark;
import com.minitube.project_undergraduate.model.User;
import com.minitube.project_undergraduate.model.Video;
import com.minitube.project_undergraduate.repository.BookmarkRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BookmarkService {

    private final BookmarkRepository bookmarkRepository;
    private final VideoService videoService;

    public BookmarkService(BookmarkRepository bookmarkRepository, VideoService videoService) {
        this.bookmarkRepository = bookmarkRepository;
        this.videoService = videoService;
    }

    public List<Bookmark> getUserBookmarks(User user) {
        return bookmarkRepository.findByUserOrderByBookmarkedAtDesc(user);
    }

    public Bookmark addBookmark(User user, Long videoId) {
        Video video = videoService.getVideoById(videoId);

        return bookmarkRepository.findByUserAndVideo(user, video)
                .orElseGet(() -> bookmarkRepository.save(new Bookmark(user, video)));
    }

    public void removeBookmark(Long bookmarkId, User user) {
        Bookmark bookmark = bookmarkRepository.findById(bookmarkId)
                .orElseThrow(() -> new ResourceNotFoundException("Bookmark not found"));

        if (!bookmark.getUser().getId().equals(user.getId())) {
            throw new UnauthorizedActionException("Not authorized to delete this bookmark.");
        }

        bookmarkRepository.delete(bookmark);
    }
}
