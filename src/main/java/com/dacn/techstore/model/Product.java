package com.dacn.techstore.model;

import java.util.HashMap;
import java.util.Map;

public class Product {
    private String id;
    private String code;
    private String name;
    private String category; // LAPTOP, CPU, MAINBOARD, RAM, GPU, STORAGE, PSU, CASE, COOLER, MONITOR, ACCESSORY
    private String brand;
    private double price;
    private double originalPrice;
    private int discountPercent;
    private String description;
    private String imageUrl;
    private int totalStock;
    private Map<String, Integer> warehouseStock = new HashMap<>(); // warehouseCode -> quantity
    
    // Clearance / Thanh Lý
    private boolean isClearance;
    private String clearanceCondition; // "Like New 99%", "Hàng trưng bày", "Trôi bảo hành 95%"
    private int clearanceWarrantyMonths;
    private String clearanceReason;

    // Hardware specifications for PC Builder Compatibility
    private String socket;          // e.g. "LGA1700", "AM5", "AM4"
    private String ramType;         // e.g. "DDR4", "DDR5"
    private String formFactor;      // e.g. "ATX", "Micro-ATX", "Mini-ITX"
    private int tdpWatt;            // Công suất tiêu thụ điện (W)
    private int psuWattage;         // Công suất nguồn cung cấp (W) cho PSU
    private int vgaLengthMm;        // Chiều dài card VGA (mm)
    private int caseMaxVgaLengthMm; // Chiều dài tối đa VGA mà vỏ case chứa được (mm)
    private String capacity;        // Dung lượng (e.g. 16GB, 1TB SSD, 32GB)

    private double rating;
    private int reviewsCount;
    private int reorderThreshold = 10;
    private int version = 1; // Optimistic Locking version synced across SQL Server & PostgreSQL

    public Product() {}

    public Product(String id, String code, String name, String category, String brand, double price, double originalPrice,
                   String description, String imageUrl, int totalStock, boolean isClearance) {
        this.id = id;
        this.code = code;
        this.name = name;
        this.category = category;
        this.brand = brand;
        this.price = price;
        this.originalPrice = originalPrice;
        if (originalPrice > price && originalPrice > 0) {
            this.discountPercent = (int) Math.round((originalPrice - price) / originalPrice * 100);
        }
        this.description = description;
        this.imageUrl = imageUrl;
        this.totalStock = totalStock;
        this.isClearance = isClearance;
        this.rating = 4.8;
        this.reviewsCount = 42;
    }

    // Getters and setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }

    public double getPrice() { return price; }
    public void setPrice(double price) { this.price = price; }

    public double getOriginalPrice() { return originalPrice; }
    public void setOriginalPrice(double originalPrice) { this.originalPrice = originalPrice; }

    public int getDiscountPercent() { return discountPercent; }
    public void setDiscountPercent(int discountPercent) { this.discountPercent = discountPercent; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public int getTotalStock() { return totalStock; }
    public void setTotalStock(int totalStock) { this.totalStock = totalStock; }

    public Map<String, Integer> getWarehouseStock() { return warehouseStock; }
    public void setWarehouseStock(Map<String, Integer> warehouseStock) { this.warehouseStock = warehouseStock; }

    public boolean isClearance() { return isClearance; }
    public void setClearance(boolean clearance) { isClearance = clearance; }

    public String getClearanceCondition() { return clearanceCondition; }
    public void setClearanceCondition(String clearanceCondition) { this.clearanceCondition = clearanceCondition; }

    public int getClearanceWarrantyMonths() { return clearanceWarrantyMonths; }
    public void setClearanceWarrantyMonths(int clearanceWarrantyMonths) { this.clearanceWarrantyMonths = clearanceWarrantyMonths; }

    public String getClearanceReason() { return clearanceReason; }
    public void setClearanceReason(String clearanceReason) { this.clearanceReason = clearanceReason; }

    public String getSocket() { return socket; }
    public void setSocket(String socket) { this.socket = socket; }

    public String getRamType() { return ramType; }
    public void setRamType(String ramType) { this.ramType = ramType; }

    public String getFormFactor() { return formFactor; }
    public void setFormFactor(String formFactor) { this.formFactor = formFactor; }

    public int getTdpWatt() { return tdpWatt; }
    public void setTdpWatt(int tdpWatt) { this.tdpWatt = tdpWatt; }

    public int getPsuWattage() { return psuWattage; }
    public void setPsuWattage(int psuWattage) { this.psuWattage = psuWattage; }

    public int getVgaLengthMm() { return vgaLengthMm; }
    public void setVgaLengthMm(int vgaLengthMm) { this.vgaLengthMm = vgaLengthMm; }

    public int getCaseMaxVgaLengthMm() { return caseMaxVgaLengthMm; }
    public void setCaseMaxVgaLengthMm(int caseMaxVgaLengthMm) { this.caseMaxVgaLengthMm = caseMaxVgaLengthMm; }

    public String getCapacity() { return capacity; }
    public void setCapacity(String capacity) { this.capacity = capacity; }

    public double getRating() { return rating; }
    public void setRating(double rating) { this.rating = rating; }

    public int getReviewsCount() { return reviewsCount; }
    public void setReviewsCount(int reviewsCount) { this.reviewsCount = reviewsCount; }

    public int getReorderThreshold() { return reorderThreshold; }
    public void setReorderThreshold(int reorderThreshold) { this.reorderThreshold = reorderThreshold; }

    public int getVersion() { return version; }
    public void setVersion(int version) { this.version = version; }
}
