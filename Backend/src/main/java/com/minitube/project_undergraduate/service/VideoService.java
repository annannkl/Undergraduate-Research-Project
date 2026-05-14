package com.minitube.project_undergraduate.service;

import com.minitube.project_undergraduate.exception.ResourceNotFoundException;
import com.minitube.project_undergraduate.model.User;
import com.minitube.project_undergraduate.model.Video;
import com.minitube.project_undergraduate.repository.VideoRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class VideoService {

    private final VideoRepository videoRepository;

    public VideoService(VideoRepository videoRepository) {
        this.videoRepository = videoRepository;
    }

    public Page<Video> getAllVideos(int page, int size) {
        return videoRepository.findAll(PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")));
    }

    public List<Video> getTrendingVideos(int limit) {
        return videoRepository.findAllByOrderByViewsDesc(PageRequest.of(0, limit)).getContent();
    }

    public Video getVideoById(Long id) {
        return videoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Video not found with id: " + id));
    }

    public Video createVideo(Video video, User uploader) {
        video.setUploadedBy(uploader);
        return videoRepository.save(video);
    }

    public List<Video> getVideosByUser(User user) {
        return videoRepository.findByUploadedBy(user);
    }

    public Video incrementViews(Long id) {
        Video video = getVideoById(id);
        video.setViews(video.getViews() + 1);
        return videoRepository.save(video);
    }

    public List<Video> searchVideos(String query) {
        return videoRepository.findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCase(query, query);
    }

    public List<Video> getVideosByCategory(String category) {
        return videoRepository.findByCategoryIgnoreCase(category);
    }

    public List<String> getAllCategories() {
        return videoRepository.findDistinctCategories();
    }

    public void deleteVideo(Long id) {
        if (!videoRepository.existsById(id))
            throw new ResourceNotFoundException("Video not found with id: " + id);
        videoRepository.deleteById(id);
    }

    public long count() { return videoRepository.count(); }
}
