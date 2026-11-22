package com.dacn.techstore.model;

public class Warehouse {
    private String id;
    private String code;
    private String name;
    private String region; // "BẮC", "TRUNG", "NAM", "TÂY NAM BỘ"
    private String address;
    private String province;
    private double latitude;
    private double longitude;
    private String hotline;
    private String managerName;
    private int capacityPallets;
    private int occupiedPallets;
    private int activeContainersCount;

    public Warehouse() {}

    public Warehouse(String id, String code, String name, String region, String address, String province,
                     double latitude, double longitude, String hotline, String managerName,
                     int capacityPallets, int occupiedPallets, int activeContainersCount) {
        this.id = id;
        this.code = code;
        this.name = name;
        this.region = region;
        this.address = address;
        this.province = province;
        this.latitude = latitude;
        this.longitude = longitude;
        this.hotline = hotline;
        this.managerName = managerName;
        this.capacityPallets = capacityPallets;
        this.occupiedPallets = occupiedPallets;
        this.activeContainersCount = activeContainersCount;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getRegion() { return region; }
    public void setRegion(String region) { this.region = region; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getProvince() { return province; }
    public void setProvince(String province) { this.province = province; }

    public double getLatitude() { return latitude; }
    public void setLatitude(double latitude) { this.latitude = latitude; }

    public double getLongitude() { return longitude; }
    public void setLongitude(double longitude) { this.longitude = longitude; }

    public String getHotline() { return hotline; }
    public void setHotline(String hotline) { this.hotline = hotline; }

    public String getManagerName() { return managerName; }
    public void setManagerName(String managerName) { this.managerName = managerName; }

    public int getCapacityPallets() { return capacityPallets; }
    public void setCapacityPallets(int capacityPallets) { this.capacityPallets = capacityPallets; }

    public int getOccupiedPallets() { return occupiedPallets; }
    public void setOccupiedPallets(int occupiedPallets) { this.occupiedPallets = occupiedPallets; }

    public int getActiveContainersCount() { return activeContainersCount; }
    public void setActiveContainersCount(int activeContainersCount) { this.activeContainersCount = activeContainersCount; }

    public int getOccupancyRate() {
        if (capacityPallets == 0) return 0;
        return (int) Math.round(((double) occupiedPallets / capacityPallets) * 100);
    }
}
