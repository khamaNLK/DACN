package com.dacn.techstore.model;

public class StockMovement {
    private String id;
    private String productId;
    private String productCode;
    private String productName;
    private String warehouseCode;   // WH-HN, WH-HP, WH-DN, WH-HCM, WH-CT, or ALL_5_WH
    private String changeType;      // IMPORT_FILE, RESTOCK, EXPORT_OUT, ADJUST_MANUAL, TRANSFER_OUT, TRANSFER_IN, ORDER_DEDUCT
    private int quantityBefore;
    private int quantityChange;
    private int quantityAfter;
    private String referenceBatch;
    private String note;
    private String performedBy;
    private String createdAt;

    public StockMovement() {}

    public StockMovement(String id, String productId, String productCode, String productName,
                         String warehouseCode, String changeType, int quantityBefore,
                         int quantityChange, int quantityAfter, String referenceBatch,
                         String note, String performedBy, String createdAt) {
        this.id = id;
        this.productId = productId;
        this.productCode = productCode;
        this.productName = productName;
        this.warehouseCode = warehouseCode;
        this.changeType = changeType;
        this.quantityBefore = quantityBefore;
        this.quantityChange = quantityChange;
        this.quantityAfter = quantityAfter;
        this.referenceBatch = referenceBatch;
        this.note = note;
        this.performedBy = performedBy;
        this.createdAt = createdAt;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getProductId() { return productId; }
    public void setProductId(String productId) { this.productId = productId; }

    public String getProductCode() { return productCode; }
    public void setProductCode(String productCode) { this.productCode = productCode; }

    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }

    public String getWarehouseCode() { return warehouseCode; }
    public void setWarehouseCode(String warehouseCode) { this.warehouseCode = warehouseCode; }

    public String getChangeType() { return changeType; }
    public void setChangeType(String changeType) { this.changeType = changeType; }

    public int getQuantityBefore() { return quantityBefore; }
    public void setQuantityBefore(int quantityBefore) { this.quantityBefore = quantityBefore; }

    public int getQuantityChange() { return quantityChange; }
    public void setQuantityChange(int quantityChange) { this.quantityChange = quantityChange; }

    public int getQuantityAfter() { return quantityAfter; }
    public void setQuantityAfter(int quantityAfter) { this.quantityAfter = quantityAfter; }

    public String getReferenceBatch() { return referenceBatch; }
    public void setReferenceBatch(String referenceBatch) { this.referenceBatch = referenceBatch; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }

    public String getPerformedBy() { return performedBy; }
    public void setPerformedBy(String performedBy) { this.performedBy = performedBy; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
