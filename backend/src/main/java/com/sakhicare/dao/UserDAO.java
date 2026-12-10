
package com.sakhicare.dao;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

import com.sakhicare.config.DBConnection;
import com.sakhicare.model.User;

public class UserDAO {

    public boolean emailExists(String email) throws SQLException {
        String sql = "SELECT id FROM users WHERE email = ?";

        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement =
                     connection.prepareStatement(sql)) {

            statement.setString(1, email);

            try (ResultSet result = statement.executeQuery()) {
                return result.next();
            }
        }
    }

    public boolean createUser(User user) throws SQLException {
        String sql = """
                INSERT INTO users (full_name, age, email, password_hash)
                VALUES (?, ?, ?, ?)
                """;

        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement =
                     connection.prepareStatement(sql)) {

            statement.setString(1, user.getFullName());
            statement.setInt(2, user.getAge());
            statement.setString(3, user.getEmail());
            statement.setString(4, user.getPasswordHash());

            return statement.executeUpdate() == 1;
        }
    }

    public User findByEmail(String email) throws SQLException {
        String sql = """
                SELECT id, full_name, age, email, password_hash
                FROM users
                WHERE email = ?
                """;

        try (Connection connection = DBConnection.getConnection();
             PreparedStatement statement =
                     connection.prepareStatement(sql)) {

            statement.setString(1, email);

            try (ResultSet result = statement.executeQuery()) {
                if (!result.next()) {
                    return null;
                }

                User user = new User();
                user.setId(result.getLong("id"));
                user.setFullName(result.getString("full_name"));
                user.setAge(result.getInt("age"));
                user.setEmail(result.getString("email"));
                user.setPasswordHash(result.getString("password_hash"));

                return user;
            }
        }
    }
}
