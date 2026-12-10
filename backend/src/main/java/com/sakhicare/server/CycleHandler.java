package com.sakhicare.server;

import java.io.IOException;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sakhicare.dao.CycleDAO;
import com.sakhicare.model.CycleRecord;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;

public class CycleHandler implements HttpHandler {

    private final CycleDAO cycleDAO = new CycleDAO();
    private final ObjectMapper mapper = new ObjectMapper();

    @Override
    public void handle(HttpExchange exchange) throws IOException {

        exchange.getResponseHeaders().set(
                "Access-Control-Allow-Origin",
                "http://localhost:5173");

        exchange.getResponseHeaders().set(
                "Access-Control-Allow-Methods",
                "GET, POST, DELETE, OPTIONS");

        exchange.getResponseHeaders().set(
                "Access-Control-Allow-Headers",
                "Content-Type");

        exchange.getResponseHeaders().set(
                "Content-Type",
                "application/json; charset=UTF-8");

        try {
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            String method = exchange.getRequestMethod();
            String path = exchange.getRequestURI().getPath();

            if ("GET".equalsIgnoreCase(method)
                    && "/api/cycle-records".equals(path)) {
                handleGet(exchange);
            } else if ("POST".equalsIgnoreCase(method)
                    && "/api/cycle-records".equals(path)) {
                handlePost(exchange);
            } else if ("DELETE".equalsIgnoreCase(method)
                    && path.matches("/api/cycle-records/\\d+")) {
                handleDelete(exchange, path);
            } else {
                sendJson(exchange, 404,
                        Map.of("message", "Endpoint not found"));
            }

        } catch (IllegalArgumentException e) {
            sendJson(exchange, 400,
                    Map.of("message", "Invalid input: " + e.getMessage()));
        } catch (SQLException e) {
            e.printStackTrace();
            sendJson(exchange, 500,
                    Map.of("message", "Database operation failed"));
        } catch (Exception e) {
            e.printStackTrace();
            sendJson(exchange, 500,
                    Map.of("message", "Internal server error"));
        } finally {
            exchange.close();
        }
    }

    private void handleGet(HttpExchange exchange)
            throws IOException, SQLException {

        Map<String, String> query =
                parseQuery(exchange.getRequestURI().getRawQuery());

        long userId = parsePositiveId(query.get("userId"), "userId");

        sendJson(exchange, 200,
                cycleDAO.findByUserId(userId));
    }

    private void handlePost(HttpExchange exchange)
            throws IOException, SQLException {

        CycleRecord record = mapper.readValue(
                exchange.getRequestBody(),
                CycleRecord.class);

        if (record.getUserId() <= 0) {
            throw new IllegalArgumentException("userId is required");
        }

        if (record.getStartDate() == null
                || record.getStartDate().isBlank()) {
            throw new IllegalArgumentException("startDate is required");
        }

        LocalDate start = LocalDate.parse(record.getStartDate());

        if (record.getEndDate() != null
                && !record.getEndDate().isBlank()) {
            LocalDate end = LocalDate.parse(record.getEndDate());

            if (end.isBefore(start)) {
                throw new IllegalArgumentException(
                        "endDate cannot be before startDate");
            }
        } else {
            record.setEndDate(null);
        }

        record.setBleedingLevel(
                defaultIfBlank(record.getBleedingLevel(), "Medium"));

        record.setPainLevel(
                defaultIfBlank(record.getPainLevel(), "None"));

        record.setNotes(
                record.getNotes() == null ? "" : record.getNotes());

        CycleRecord saved = cycleDAO.create(record);
        sendJson(exchange, 201, saved);
    }

    private void handleDelete(HttpExchange exchange, String path)
            throws IOException, SQLException {

        String idText = path.substring(
                "/api/cycle-records/".length());

        long recordId = parsePositiveId(idText, "record ID");

        Map<String, String> query =
                parseQuery(exchange.getRequestURI().getRawQuery());

        long userId = parsePositiveId(query.get("userId"), "userId");

        boolean deleted = cycleDAO.delete(recordId, userId);

        if (deleted) {
            sendJson(exchange, 200,
                    Map.of("message", "Cycle record deleted"));
        } else {
            sendJson(exchange, 404,
                    Map.of("message", "Cycle record not found"));
        }
    }

    private long parsePositiveId(String value, String field) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(field + " is required");
        }

        try {
            long id = Long.parseLong(value);

            if (id <= 0) {
                throw new IllegalArgumentException(
                        field + " must be positive");
            }

            return id;
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException(
                    field + " must be a number");
        }
    }

    private String defaultIfBlank(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value;
    }

    private Map<String, String> parseQuery(String rawQuery) {
        Map<String, String> values = new HashMap<>();

        if (rawQuery == null || rawQuery.isBlank()) {
            return values;
        }

        for (String pair : rawQuery.split("&")) {
            String[] parts = pair.split("=", 2);

            String key = URLDecoder.decode(
                    parts[0], StandardCharsets.UTF_8);

            String value = parts.length > 1
                    ? URLDecoder.decode(parts[1], StandardCharsets.UTF_8)
                    : "";

            values.put(key, value);
        }

        return values;
    }

    private void sendJson(
            HttpExchange exchange,
            int status,
            Object data) throws IOException {

        byte[] response = mapper.writeValueAsBytes(data);

        exchange.sendResponseHeaders(status, response.length);

        try (var output = exchange.getResponseBody()) {
            output.write(response);
        }
    }
}