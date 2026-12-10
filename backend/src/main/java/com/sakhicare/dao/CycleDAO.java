package com.sakhicare.dao;

import java.sql.Connection;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Types;
import java.util.ArrayList;
import java.util.List;

import com.sakhicare.config.DBConnection;
import com.sakhicare.model.CycleRecord;

public class CycleDAO {

    public CycleRecord create(CycleRecord record) throws SQLException {
        String sql = """
                INSERT INTO cycle_records
                (user_id, start_date, end_date,
                 bleeding_level, pain_level, notes)
                VALUES (?, ?, ?, ?, ?, ?)
                """;

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(
                     sql, Statement.RETURN_GENERATED_KEYS)) {

            ps.setLong(1, record.getUserId());
            ps.setDate(2, Date.valueOf(record.getStartDate()));

            if (record.getEndDate() == null
                    || record.getEndDate().isBlank()) {
                ps.setNull(3, Types.DATE);
            } else {
                ps.setDate(3, Date.valueOf(record.getEndDate()));
            }

            ps.setString(4, record.getBleedingLevel());
            ps.setString(5, record.getPainLevel());
            ps.setString(6, record.getNotes());

            ps.executeUpdate();

            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) {
                    record.setId(keys.getLong(1));
                }
            }
        }

        return record;
    }

    public List<CycleRecord> findByUserId(long userId)
            throws SQLException {

        String sql = """
                SELECT id, user_id, start_date, end_date,
                       bleeding_level, pain_level, notes
                FROM cycle_records
                WHERE user_id = ?
                ORDER BY start_date DESC, id DESC
                """;

        List<CycleRecord> records = new ArrayList<>();

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {

            ps.setLong(1, userId);

            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    records.add(mapRecord(rs));
                }
            }
        }

        return records;
    }

    public boolean delete(long recordId, long userId)
            throws SQLException {

        String sql = """
                DELETE FROM cycle_records
                WHERE id = ? AND user_id = ?
                """;

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {

            ps.setLong(1, recordId);
            ps.setLong(2, userId);

            return ps.executeUpdate() > 0;
        }
    }

    private CycleRecord mapRecord(ResultSet rs)
            throws SQLException {

        Date start = rs.getDate("start_date");
        Date end = rs.getDate("end_date");

        return new CycleRecord(
                rs.getLong("id"),
                rs.getLong("user_id"),
                start == null ? null : start.toString(),
                end == null ? null : end.toString(),
                rs.getString("bleeding_level"),
                rs.getString("pain_level"),
                rs.getString("notes")
        );
    }
}