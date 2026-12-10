
package com.sakhicare;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class DBConnectionTest {

    public static void main(String[] args) {

        String url = "jdbc:mysql://localhost:3306/sakhicare_db";
        String username = "root";
        String password = "root";

        try (Connection connection =
                     DriverManager.getConnection(url, username, password)) {

            System.out.println("Database connected successfully!");
            System.out.println("Connection status: "
                    + !connection.isClosed());

        } catch (SQLException e) {
            System.out.println("Database connection failed!");
            e.printStackTrace();
        }
    }
}
