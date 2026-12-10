
package com.sakhicare.server;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.sakhicare.model.User;
import com.sakhicare.services.AuthService;
import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.sql.SQLException;

public class AuthHandler implements HttpHandler {

    private final AuthService authService = new AuthService();
    private final ObjectMapper mapper = new ObjectMapper();

    @Override
    public void handle(HttpExchange exchange) throws IOException {
        String method = exchange.getRequestMethod();
        String path = exchange.getRequestURI().getPath();

        System.out.println("Request method: " + method);
        System.out.println("Request path: " + path);

        addCorsHeaders(exchange);

        try {
            // Browser CORS preflight request
            if ("OPTIONS".equalsIgnoreCase(method)) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if (!"POST".equalsIgnoreCase(method)) {
                sendJson(exchange, 405, "Method not allowed.");
                return;
            }

            JsonNode body = mapper.readTree(exchange.getRequestBody());

            if (body == null || !body.isObject()) {
                sendJson(exchange, 400, "Invalid JSON request.");
                return;
            }

            switch (path) {
                case "/api/auth/register" ->
                        register(exchange, body);

                case "/api/auth/login" ->
                        login(exchange, body);

                default ->
                        sendJson(exchange, 404, "Endpoint not found.");
            }

        } catch (IllegalArgumentException e) {
            sendJson(exchange, 400, e.getMessage());

        } catch (SQLException e) {
            e.printStackTrace();
            sendJson(exchange, 500,
                    "Database error. Check the Java terminal.");

        } catch (Exception e) {
            e.printStackTrace();
            sendJson(exchange, 500,
                    "Server error. Check the Java terminal.");

        } finally {
            exchange.close();
        }
    }

    private void register(HttpExchange exchange, JsonNode body)
            throws IOException, SQLException {

        String name = getText(body, "name");
        int age = getAge(body);
        String email = getText(body, "email");
        String password = getText(body, "password");

        authService.register(name, age, email, password);

        ObjectNode response = mapper.createObjectNode();
        response.put("message",
                "Registration successful! Please log in.");

        sendJson(exchange, 201, response);
    }

    private void login(HttpExchange exchange, JsonNode body)
            throws IOException, SQLException {

        String email = getText(body, "email");
        String password = getText(body, "password");

        User user = authService.login(email, password);

        ObjectNode response = mapper.createObjectNode();
        response.put("message", "Login successful.");
        response.put("id", user.getId());
        response.put("name", user.getFullName());
        response.put("email", user.getEmail());

        // Never return the password or password hash.
        sendJson(exchange, 200, response);
    }

    private String getText(JsonNode body, String field) {
        JsonNode value = body.get(field);

        if (value == null || !value.isTextual()) {
            throw new IllegalArgumentException(
                    "Missing or invalid field: " + field);
        }

        return value.asText();
    }

    private int getAge(JsonNode body) {
        JsonNode value = body.get("age");

        if (value == null || !value.isIntegralNumber()
                || !value.canConvertToInt()) {
            throw new IllegalArgumentException(
                    "Missing or invalid age.");
        }

        return value.asInt();
    }

    private void addCorsHeaders(HttpExchange exchange) {
        Headers headers = exchange.getResponseHeaders();

        // Change this if your React app uses a different origin.
        headers.set("Access-Control-Allow-Origin",
                "http://localhost:5173");
        headers.set("Access-Control-Allow-Methods",
                "POST, OPTIONS");
        headers.set("Access-Control-Allow-Headers",
                "Content-Type");
        headers.set("Content-Type",
                "application/json; charset=UTF-8");
    }

    private void sendJson(
            HttpExchange exchange, int status, String message)
            throws IOException {

        ObjectNode response = mapper.createObjectNode();
        response.put("message", message);
        sendJson(exchange, status, response);
    }

    private void sendJson(
            HttpExchange exchange, int status, ObjectNode response)
            throws IOException {

        byte[] bytes = mapper.writeValueAsString(response)
                .getBytes(StandardCharsets.UTF_8);

        exchange.sendResponseHeaders(status, bytes.length);
        exchange.getResponseBody().write(bytes);
    }
}
