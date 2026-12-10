package com.sakhicare.config;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class DBConnection {

    private static final String URL =
            "jdbc:mysql://localhost:3306/sakhicare_db";

    private static final String USER = "root";

    private static final String PASSWORD =
            System.getenv("SAKHICARE_DB_PASSWORD");

    private DBConnection() {
    }

    public static Connection getConnection() throws SQLException {

        if (PASSWORD == null || PASSWORD.isBlank()) {
            throw new SQLException(
                    "SAKHICARE_DB_PASSWORD environment variable is not set.");
        }

        try {
            // Explicitly load the MySQL JDBC driver.
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException e) {
            throw new SQLException(
                    "MySQL JDBC driver is missing from the runtime classpath.",
                    e);
        }

        return DriverManager.getConnection(URL, USER, PASSWORD);
    }
}