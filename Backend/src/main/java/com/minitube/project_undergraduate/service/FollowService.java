package com.minitube.project_undergraduate.service;

import com.minitube.project_undergraduate.model.Follow;
import com.minitube.project_undergraduate.model.User;
import com.minitube.project_undergraduate.repository.FollowRepository;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Optional;

@Service
public class FollowService {

    private final FollowRepository followRepository;
    private final UserService userService;
    private final NotificationService notificationService;

    public FollowService(FollowRepository followRepository, UserService userService,
                         @Lazy NotificationService notificationService) {
        this.followRepository = followRepository;
        this.userService = userService;
        this.notificationService = notificationService;
    }

    public Map<String, Object> toggleFollow(User currentUser, Long targetUserId) {
        if (currentUser.getId().equals(targetUserId))
            throw new IllegalArgumentException("You cannot follow yourself.");

        User target = userService.getUserById(targetUserId);
        Optional<Follow> existing = followRepository.findByFollowerAndFollowing(currentUser, target);
        boolean nowFollowing;

        if (existing.isPresent()) {
            followRepository.delete(existing.get());
            nowFollowing = false;
        } else {
            Follow follow = new Follow();
            follow.setFollower(currentUser);
            follow.setFollowing(target);
            followRepository.save(follow);
            nowFollowing = true;

            notificationService.createNotification(
                target,
                currentUser.getUsername() + " started following you",
                "FOLLOW",
                null
            );
        }

        long followers = followRepository.countByFollowing(target);
        return Map.of("following", nowFollowing, "followers", followers);
    }

    public Map<String, Object> getFollowInfo(Long userId, User currentUser) {
        User target = userService.getUserById(userId);
        long followers = followRepository.countByFollowing(target);
        long following = followRepository.countByFollower(target);
        boolean isFollowing = currentUser != null &&
                followRepository.existsByFollowerAndFollowing(currentUser, target);
        return Map.of("followers", followers, "following", following, "isFollowing", isFollowing);
    }
}
