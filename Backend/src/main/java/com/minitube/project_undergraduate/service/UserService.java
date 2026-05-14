package com.minitube.project_undergraduate.service;

import com.minitube.project_undergraduate.exception.ResourceNotFoundException;
import com.minitube.project_undergraduate.model.User;
import com.minitube.project_undergraduate.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User register(String username, String email, String password) {
        if (username == null || username.trim().length() < 3)
            throw new IllegalArgumentException("Username must be at least 3 characters long.");
        if (username.trim().length() > 30)
            throw new IllegalArgumentException("Username must not exceed 30 characters.");
        if (email == null || !email.matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$"))
            throw new IllegalArgumentException("Please provide a valid email address.");
        if (password == null || password.length() < 6)
            throw new IllegalArgumentException("Password must be at least 6 characters long.");
        if (!password.matches(".*[A-Za-z].*") || !password.matches(".*\\d.*"))
            throw new IllegalArgumentException("Password must contain at least one letter and one number.");
        if (userRepository.findByUsername(username.trim()).isPresent())
            throw new IllegalArgumentException("Username already taken.");

        User user = new User();
        user.setUsername(username.trim());
        user.setEmail(email.trim());
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(User.Role.USER);
        return userRepository.save(user);
    }

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }

    public Optional<User> findByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    public User updateProfile(User currentUser, String newEmail, String newPassword, String newBio) {
        if (newEmail != null && !newEmail.isBlank()) {
            if (!newEmail.matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$"))
                throw new IllegalArgumentException("Please provide a valid email address.");
            currentUser.setEmail(newEmail.trim());
        }
        if (newPassword != null && !newPassword.isBlank()) {
            if (newPassword.length() < 6)
                throw new IllegalArgumentException("Password must be at least 6 characters long.");
            if (!newPassword.matches(".*[A-Za-z].*") || !newPassword.matches(".*\\d.*"))
                throw new IllegalArgumentException("Password must contain at least one letter and one number.");
            currentUser.setPassword(passwordEncoder.encode(newPassword));
        }
        if (newBio != null) {
            String trimmed = newBio.trim();
            if (trimmed.length() > 500)
                throw new IllegalArgumentException("Bio must not exceed 500 characters.");
            currentUser.setBio(trimmed.isEmpty() ? null : trimmed);
        }
        return userRepository.save(currentUser);
    }

    public List<User> getAllUsers() { return userRepository.findAll(); }

    public void deleteUser(Long id) {
        if (!userRepository.existsById(id))
            throw new ResourceNotFoundException("User not found with id: " + id);
        userRepository.deleteById(id);
    }

    public long count() { return userRepository.count(); }
}
