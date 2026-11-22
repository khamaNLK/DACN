package com.dacn.techstore.model;

public class Promotion {
    private String id;
    private String code;           // e.g. "TECH2026", "VNPAY50", "MOMOBLACK"
    private String title;
    private String description;
    private int discountPercent;
    private double maxDiscountAmount;
    private double minOrderAmount;
    private String validUntil;
    private boolean active;
    private String bannerUrl;

    public Promotion() {}

    public Promotion(String id, String code, String title, String description, int discountPercent,
                     double maxDiscountAmount, double minOrderAmount, String validUntil, boolean active, String bannerUrl) {
        this.id = id;
        this.code = code;
        this.title = title;
        this.description = description;
        this.discountPercent = discountPercent;
        this.maxDiscountAmount = maxDiscountAmount;
        this.minOrderAmount = minOrderAmount;
        this.validUntil = validUntil;
        this.active = active;
        this.bannerUrl = bannerUrl;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public int getDiscountPercent() { return discountPercent; }
    public void setDiscountPercent(int discountPercent) { this.discountPercent = discountPercent; }

    public double getMaxDiscountAmount() { return maxDiscountAmount; }
    public void setMaxDiscountAmount(double maxDiscountAmount) { this.maxDiscountAmount = maxDiscountAmount; }

    public double getMinOrderAmount() { return minOrderAmount; }
    public void setMinOrderAmount(double minOrderAmount) { this.minOrderAmount = minOrderAmount; }

    public String getValidUntil() { return validUntil; }
    public void setValidUntil(String validUntil) { this.validUntil = validUntil; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public String getBannerUrl() { return bannerUrl; }
    public void setBannerUrl(String bannerUrl) { this.bannerUrl = bannerUrl; }
}
