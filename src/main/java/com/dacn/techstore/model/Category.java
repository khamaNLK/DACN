package com.dacn.techstore.model;

public class Category {
    private String id;
    private String code;
    private String name;
    private String description;
    private String iconClass;
    private int displayOrder;
    private boolean active = true;
    private String createdAt;

    public Category() {}

    public Category(String code, String name, String description, String iconClass, int displayOrder, String createdAt) {
        this.id = code;
        this.code = code;
        this.name = name;
        this.description = description;
        this.iconClass = iconClass;
        this.displayOrder = displayOrder;
        this.active = true;
        this.createdAt = createdAt;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) {
        this.code = code;
        if (this.id == null || this.id.isEmpty()) this.id = code;
    }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getIconClass() { return iconClass; }
    public void setIconClass(String iconClass) { this.iconClass = iconClass; }

    public int getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
