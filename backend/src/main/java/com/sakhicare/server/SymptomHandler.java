
package com.sakhicare.server;

import java.io.IOException;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sakhicare.dao.SymptomDAO;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;

public class SymptomHandler implements HttpHandler {

    private final SymptomDAO symptomDAO = new SymptomDAO();
    private final ObjectMapper mapper = new ObjectMapper();

    @Override
    public void handle(HttpExchange exchange) throws IOException {

        exchange.getResponseHeaders().set(
                "Access-Control-Allow-Origin", "http://localhost:5173");

        exchange.getResponseHeaders().set(
                "Access-Control-Allow-Methods",
                "GET, POST, PUT, DELETE, OPTIONS");

        exchange.getResponseHeaders().set(
                "Access-Control-Allow-Headers", "Content-Type");

        exchange.getResponseHeaders().set(
                "Content-Type", "application/json; charset=UTF-8");

        try {
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            String method = exchange.getRequestMethod();
            String path = exchange.getRequestURI().getPath();

            if ("/api/symptom-entries".equals(path)
                    && "GET".equalsIgnoreCase(method)) {
                handleGet(exchange);

            } else if ("/api/symptom-entries".equals(path)
                    && "POST".equalsIgnoreCase(method)) {
                handlePost(exchange);

            } else if (path.matches("/api/symptom-entries/\\d+")
                    && "PUT".equalsIgnoreCase(method)) {
                handlePut(exchange, path);

            } else if (path.matches("/api/symptom-entries/\\d+")
                    && "DELETE".equalsIgnoreCase(method)) {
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

        sendJson(exchange, 200, symptomDAO.findByUserId(userId));
    }

    private void handlePost(HttpExchange exchange) throws Exception {

        JsonNode body = mapper.readTree(exchange.getRequestBody());
        EntryData data = readEntry(body);

        long userId = parsePositiveId(
                body.path("userId").asText(null), "userId");

        Map<String, Object> saved = symptomDAO.create(
                userId, data.entryDate, data.symptoms,
                data.mood, data.sleep, data.energy, data.notes);

        sendJson(exchange, 201, saved);
    }

    private void handlePut(HttpExchange exchange, String path)
            throws Exception {

        long id = parsePositiveId(
                path.substring("/api/symptom-entries/".length()),
                "entry ID");

        JsonNode body = mapper.readTree(exchange.getRequestBody());
        EntryData data = readEntry(body);

        long userId = parsePositiveId(
                body.path("userId").asText(null), "userId");

        Map<String, Object> updated = symptomDAO.update(
                id, userId, data.entryDate, data.symptoms,
                data.mood, data.sleep, data.energy, data.notes);

        if (updated == null) {
            sendJson(exchange, 404,
                    Map.of("message", "Symptom entry not found"));
        } else {
            sendJson(exchange, 200, updated);
        }
    }

    private void handleDelete(HttpExchange exchange, String path)
            throws IOException, SQLException {

        long id = parsePositiveId(
                path.substring("/api/symptom-entries/".length()),
                "entry ID");

        Map<String, String> query =
                parseQuery(exchange.getRequestURI().getRawQuery());

        long userId = parsePositiveId(query.get("userId"), "userId");

        boolean deleted = symptomDAO.delete(id, userId);

        if (deleted) {
            sendJson(exchange, 200,
                    Map.of("message", "Symptom entry deleted"));
        } else {
            sendJson(exchange, 404,
                    Map.of("message", "Symptom entry not found"));
        }
    }

    private EntryData readEntry(JsonNode body) {

        if (body == null || !body.isObject()) {
            throw new IllegalArgumentException("JSON body is required");
        }

        String entryDate = requiredText(body, "entryDate");

        try {
            LocalDate date = LocalDate.parse(entryDate);

            if (date.isAfter(LocalDate.now())) {
                throw new IllegalArgumentException(
                        "entryDate cannot be in the future");
            }
        } catch (java.time.format.DateTimeParseException e) {
            throw new IllegalArgumentException(
                    "entryDate must use YYYY-MM-DD format");
        }

        List<String> symptoms = new ArrayList<>();
        JsonNode symptomsNode = body.get("symptoms");

        if (symptomsNode != null && !symptomsNode.isNull()) {
            if (!symptomsNode.isArray()) {
                throw new IllegalArgumentException(
                        "symptoms must be an array");
            }

            for (JsonNode symptom : symptomsNode) {
                if (symptom.isTextual()) {
                    String value = symptom.asText().trim();
                    if (!value.isEmpty()) {
                        symptoms.add(value);
                    }
                } else {
                    throw new IllegalArgumentException(
                            "Each symptom must be text");
                }
            }
        }

        return new EntryData(
                entryDate,
                symptoms,
                optionalText(body, "mood"),
                optionalText(body, "sleep"),
                optionalText(body, "energy"),
                optionalText(body, "notes")
        );
    }

    private String requiredText(JsonNode body, String field) {
        String value = optionalText(body, field);

        if (value.isBlank()) {
            throw new IllegalArgumentException(field + " is required");
        }

        return value;
    }

    private String optionalText(JsonNode body, String field) {
        JsonNode value = body.get(field);

        if (value == null || value.isNull()) {
            return "";
        }

        if (!value.isTextual()) {
            throw new IllegalArgumentException(
                    field + " must be text");
        }

        return value.asText().trim();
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

    private static class EntryData {
        final String entryDate;
        final List<String> symptoms;
        final String mood;
        final String sleep;
        final String energy;
        final String notes;

        EntryData(
                String entryDate,
                List<String> symptoms,
                String mood,
                String sleep,
                String energy,
                String notes) {
            this.entryDate = entryDate;
            this.symptoms = symptoms;
            this.mood = mood;
            this.sleep = sleep;
            this.energy = energy;
            this.notes = notes;
        }
    }
}
