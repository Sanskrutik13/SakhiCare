package com.sakhicare.model;

public class CycleRecord {
    private long id;
    private long userId;
    private String startDate;
    private String endDate;
    private String bleedingLevel;
    private String painLevel;
    private String notes;

    public CycleRecord() {
    }

    public CycleRecord(
            long id,
            long userId,
            String startDate,
            String endDate,
            String bleedingLevel,
            String painLevel,
            String notes) {
        this.id = id;
        this.userId = userId;
        this.startDate = startDate;
        this.endDate = endDate;
        this.bleedingLevel = bleedingLevel;
        this.painLevel = painLevel;
        this.notes = notes;
    }

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public long getUserId() {
        return userId;
    }

    public void setUserId(long userId) {
        this.userId = userId;
    }

    public String getStartDate() {
        return startDate;
    }

    public void setStartDate(String startDate) {
        this.startDate = startDate;
    }

    public String getEndDate() {
        return endDate;
    }

    public void setEndDate(String endDate) {
        this.endDate = endDate;
    }

    public String getBleedingLevel() {
        return bleedingLevel;
    }

    public void setBleedingLevel(String bleedingLevel) {
        this.bleedingLevel = bleedingLevel;
    }

    public String getPainLevel() {
        return painLevel;
    }

    public void setPainLevel(String painLevel) {
        this.painLevel = painLevel;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}