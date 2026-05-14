package com.minitube.project_undergraduate.initializer;

import com.minitube.project_undergraduate.model.*;
import com.minitube.project_undergraduate.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final VideoRepository videoRepository;
    private final BookmarkRepository bookmarkRepository;
    private final CommentRepository commentRepository;
    private final FollowRepository followRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           VideoRepository videoRepository,
                           BookmarkRepository bookmarkRepository,
                           CommentRepository commentRepository,
                           FollowRepository followRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.videoRepository = videoRepository;
        this.bookmarkRepository = bookmarkRepository;
        this.commentRepository = commentRepository;
        this.followRepository = followRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        // Remove any previously seeded sample users
        removeSampleUser("alex");
        removeSampleUser("maria");
        removeSampleUser("james");
        removeSampleUser("sophie");
        removeSampleUser("carlos");

        // Create "anna" if not exists
        User anna = userRepository.findByUsername("anna").orElseGet(() -> {
            User u = new User();
            u.setUsername("anna");
            u.setEmail("anna@pixelflow.com");
            u.setPassword(passwordEncoder.encode("Anna123"));
            u.setRole(User.Role.USER);
            u.setBio("Hi! I love sharing videos and discovering new content on PixelFlow.");
            return userRepository.save(u);
        });

        // Create "admin" if not exists
        User admin = userRepository.findByUsername("admin").orElseGet(() -> {
            User u = new User();
            u.setUsername("admin");
            u.setEmail("admin@pixelflow.com");
            u.setPassword(passwordEncoder.encode("Admin123!"));
            u.setRole(User.Role.ADMIN);
            u.setBio("PixelFlow platform administrator.");
            return userRepository.save(u);
        });

        // Create sample video if none exist
        Video video;
        if (videoRepository.count() == 0) {
            video = new Video();
            video.setTitle("Welcome to PixelFlow");
            video.setDescription("Your new home for amazing video content. Discover, watch, and share!");
            video.setVideoUrl("https://example.com/video");
            video.setChannel("PixelFlow Team");
            video.setCategory("Entertainment");
            video.setViews(0L);
            video.setUploadedBy(anna);
            video = videoRepository.save(video);
        } else {
            video = videoRepository.findAll().get(0);
        }

        // Create sample bookmark if none exist
        if (bookmarkRepository.count() == 0) {
            Bookmark bookmark = new Bookmark();
            bookmark.setUser(anna);
            bookmark.setVideo(video);
            bookmark.setBookmarkedAt(LocalDateTime.now());
            bookmarkRepository.save(bookmark);
        }

        System.out.println("PixelFlow database initialized successfully!");
    }

    private void removeSampleUser(String username) {
        userRepository.findByUsername(username).ifPresent(user -> {
            followRepository.findAll().stream()
                .filter(f -> f.getFollower().getId().equals(user.getId())
                          || f.getFollowing().getId().equals(user.getId()))
                .forEach(followRepository::delete);

            commentRepository.findAll().stream()
                .filter(c -> c.getUser().getId().equals(user.getId()))
                .forEach(commentRepository::delete);

            userRepository.delete(user);
            System.out.println("Removed sample user: " + username);
        });
    }
}
