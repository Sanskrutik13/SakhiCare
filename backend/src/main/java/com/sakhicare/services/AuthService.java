
package com.sakhicare.services;

import java.sql.SQLException;
import java.util.Locale;

import org.mindrot.jbcrypt.BCrypt;

import com.sakhicare.dao.UserDAO;
import com.sakhicare.model.User;

public class AuthService {

    private final UserDAO userDAO;

    public AuthService() {
        this.userDAO = new UserDAO();
    }

    // Registration logic
    public void register(String fullName, int age,
                         String email, String password)
            throws SQLException {

        if (fullName == null || fullName.isBlank()) {
            throw new IllegalArgumentException("Full name is required.");
        }

        if (age < 13 || age > 120) {
            throw new IllegalArgumentException("Please enter a valid age.");
        }

        if (email == null || !email.matches(
                "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$")) {
            throw new IllegalArgumentException("Please enter a valid email.");
        }

        if (password == null || password.length() < 8) {
            throw new IllegalArgumentException(
                    "Password must contain at least 8 characters.");
        }

        fullName = fullName.trim();
        email = email.trim().toLowerCase(Locale.ROOT);

        if (fullName.length() > 100 || email.length() > 150) {
            throw new IllegalArgumentException("Input is too long.");
        }

        if (userDAO.emailExists(email)) {
            throw new IllegalArgumentException(
                    "An account with this email already exists.");
        }

        // Never store the original password.
        String passwordHash = BCrypt.hashpw(
                password, BCrypt.gensalt(12));

        User user = new User(
                fullName, age, email, passwordHash);

        userDAO.createUser(user);
    }

    // Login logic
    public User login(String email, String password)
            throws SQLException {

        if (email == null || email.isBlank()
                || password == null || password.isEmpty()) {
            throw new IllegalArgumentException(
                    "Email and password are required.");
        }

        email = email.trim().toLowerCase(Locale.ROOT);

        User user = userDAO.findByEmail(email);

        if (user == null
                || !BCrypt.checkpw(password, user.getPasswordHash())) {
            throw new IllegalArgumentException(
                    "Invalid email or password.");
        }

        return user;
    }
}
