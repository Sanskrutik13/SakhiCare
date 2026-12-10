
package com.sakhicare.dao;

import java.sql.Connection;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sakhicare.config.DBConnection;

public class SymptomDAO {

    private final ObjectMapper mapper = new ObjectMapper();

    public List<Map<String, Object>> findByUserId(long userId)
            throws SQLException {

        String sql = """
            SELECT symptom_id, user_id, record_date, symptoms,
                   mood, sleep_duration, energy_level, notes
            FROM symptom_entries
            WHERE user_id = ?
            ORDER BY record_date DESC, symptom_id DESC
            """;

        List<Map<String, Object>> records = new ArrayList<>();

        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {

            ps.setLong(1, userId);

            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    records.add(toMap(rs));
                }
            }
        }

        return records;
    }

    public Map<String, Object> create(
            long userId,
            String entryDate,
            List<String> symptoms,
            String mood,
            String sleep,
            String energy,
            String notes) throws Exception {

        String sql = """
            INSERT INTO symptom_entries
            (user_id, record_date, symptoms, mood,
             sleep_duration, energy_level, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """;

        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(
                     sql, Statement.RETURN_GENERATED_KEYS)) {

            ps.setLong(1, userId);
            ps.setDate(2, Date.valueOf(entryDate));
            ps.setString(3, mapper.writeValueAsString(
                    symptoms == null ? List.of() : symptoms));
            ps.setString(4, mood == null ? "" : mood);
            ps.setString(5, sleep == null ? "" : sleep);
            ps.setString(6, energy == null ? "" : energy);
            ps.setString(7, notes == null ? "" : notes);

            ps.executeUpdate();

            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) {
                    long id = keys.getLong(1);
                    return findById(id, userId);
                }
            }
        }

        throw new SQLException("Could not create symptom entry.");
    }

    public Map<String, Object> update(
            long id,
            long userId,
            String entryDate,
            List<String> symptoms,
            String mood,
            String sleep,
            String energy,
            String notes) throws Exception {

        String sql = """
            UPDATE symptom_entries
            SET record_date = ?, symptoms = ?, mood = ?,
                sleep_duration = ?, energy_level = ?, notes = ?
            WHERE symptom_id = ? AND user_id = ?
            """;

        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {

            ps.setDate(1, Date.valueOf(entryDate));
            ps.setString(2, mapper.writeValueAsString(
                    symptoms == null ? List.of() : symptoms));
            ps.setString(3, mood == null ? "" : mood);
            ps.setString(4, sleep == null ? "" : sleep);
            ps.setString(5, energy == null ? "" : energy);
            ps.setString(6, notes == null ? "" : notes);
            ps.setLong(7, id);
            ps.setLong(8, userId);

            if (ps.executeUpdate() == 0) {
                return null;
            }
        }

        return findById(id, userId);
    }

    public boolean delete(long id, long userId) throws SQLException {

        String sql = """
            DELETE FROM symptom_entries
            WHERE symptom_id = ? AND user_id = ?
            """;

        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {

            ps.setLong(1, id);
            ps.setLong(2, userId);

            return ps.executeUpdate() > 0;
        }
    }

    private Map<String, Object> findById(long id, long userId)
            throws SQLException {

        String sql = """
            SELECT symptom_id, user_id, record_date, symptoms,
                   mood, sleep_duration, energy_level, notes
            FROM symptom_entries
            WHERE symptom_id = ? AND user_id = ?
            """;

        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {

            ps.setLong(1, id);
            ps.setLong(2, userId);

            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return toMap(rs);
                }
            }
        }

        return null;
    }

    private Map<String, Object> toMap(ResultSet rs)
            throws SQLException {

        Map<String, Object> record = new LinkedHashMap<>();

        record.put("id", rs.getLong("symptom_id"));
        record.put("userId", rs.getLong("user_id"));
        record.put("entryDate",
                rs.getDate("record_date").toLocalDate().toString());

        String symptomsJson = rs.getString("symptoms");
        List<String> symptomsList;

        try {
            symptomsList = symptomsJson == null
                    ? List.of()
                    : mapper.readValue(
                            symptomsJson,
                            new TypeReference<List<String>>() {});
        } catch (Exception e) {
            // Allow older entries that stored symptoms as comma-separated text.
            symptomsList = symptomsJson == null || symptomsJson.isBlank()
                    ? List.of()
                    : Arrays.asList(symptomsJson.split("\\s*,\\s*"));
        }

        record.put("symptoms", symptomsList);
        record.put("mood", rs.getString("mood"));
        record.put("sleep", rs.getString("sleep_duration"));
        record.put("energy", rs.getString("energy_level"));
        record.put("notes", rs.getString("notes"));

        return record;
    }
}
