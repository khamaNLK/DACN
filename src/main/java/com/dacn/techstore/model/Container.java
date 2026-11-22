package com.dacn.techstore.model;

public class Container {
    private String id;
    private String code;              // e.g. "CONT-HN-HCM-01"
    private String licensePlate;      // e.g. "29C-882.19"
    private String driverName;        // e.g. "Nguyễn Văn Hùng"
    private String driverPhone;
    private String originWarehouseCode;
    private String destinationWarehouseCode;
    private String routeName;
    private double currentLat;
    private double currentLng;
    private double speedKmH;
    private String status;            // "IN_TRANSIT", "LOADING", "UNLOADING", "ARRIVED"
    private int progressPercent;
    
    // IoT Sensors Telematics
    private double temperatureCelsius;
    private double humidityPercent;
    private double shockGForce;       // Cảm biến rung chấn / va đập (G)
    private boolean doorLocked;
    private String lastUpdated;
    private boolean alertTriggered;
    private String alertMessage;
    
    // Cargo
    private String cargoDescription;
    private double cargoValueVnd;

    public Container() {}

    public Container(String id, String code, String licensePlate, String driverName, String driverPhone,
                     String originWarehouseCode, String destinationWarehouseCode, String routeName,
                     double currentLat, double currentLng, double speedKmH, String status, int progressPercent,
                     double temperatureCelsius, double humidityPercent, double shockGForce, boolean doorLocked,
                     String cargoDescription, double cargoValueVnd) {
        this.id = id;
        this.code = code;
        this.licensePlate = licensePlate;
        this.driverName = driverName;
        this.driverPhone = driverPhone;
        this.originWarehouseCode = originWarehouseCode;
        this.destinationWarehouseCode = destinationWarehouseCode;
        this.routeName = routeName;
        this.currentLat = currentLat;
        this.currentLng = currentLng;
        this.speedKmH = speedKmH;
        this.status = status;
        this.progressPercent = progressPercent;
        this.temperatureCelsius = temperatureCelsius;
        this.humidityPercent = humidityPercent;
        this.shockGForce = shockGForce;
        this.doorLocked = doorLocked;
        this.cargoDescription = cargoDescription;
        this.cargoValueVnd = cargoValueVnd;
        this.checkSensors();
    }

    public void checkSensors() {
        if (temperatureCelsius > 34.0) {
            this.alertTriggered = true;
            this.alertMessage = "CẢNH BÁO IoT: Nhiệt độ thùng xe vượt ngưỡng an toàn (" + temperatureCelsius + "°C > 34°C)! Nguy cơ hỏng linh kiện điện tử.";
        } else if (shockGForce > 2.0) {
            this.alertTriggered = true;
            this.alertMessage = "CẢNH BÁO IoT: Va đập chấn động mạnh (" + shockGForce + "G > 2.0G)! Cần kiểm tra thùng hàng vi mạch.";
        } else if (!doorLocked && "IN_TRANSIT".equals(status)) {
            this.alertTriggered = true;
            this.alertMessage = "CẢNH BÁO IoT: Cửa container chưa được khóa chốt khi xe đang lăn bánh!";
        } else {
            this.alertTriggered = false;
            this.alertMessage = "Tình trạng bình thường. Cảm biến hoạt động ổn định.";
        }
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getLicensePlate() { return licensePlate; }
    public void setLicensePlate(String licensePlate) { this.licensePlate = licensePlate; }

    public String getDriverName() { return driverName; }
    public void setDriverName(String driverName) { this.driverName = driverName; }

    public String getDriverPhone() { return driverPhone; }
    public void setDriverPhone(String driverPhone) { this.driverPhone = driverPhone; }

    public String getOriginWarehouseCode() { return originWarehouseCode; }
    public void setOriginWarehouseCode(String originWarehouseCode) { this.originWarehouseCode = originWarehouseCode; }

    public String getDestinationWarehouseCode() { return destinationWarehouseCode; }
    public void setDestinationWarehouseCode(String destinationWarehouseCode) { this.destinationWarehouseCode = destinationWarehouseCode; }

    public String getRouteName() { return routeName; }
    public void setRouteName(String routeName) { this.routeName = routeName; }

    public double getCurrentLat() { return currentLat; }
    public void setCurrentLat(double currentLat) { this.currentLat = currentLat; }

    public double getCurrentLng() { return currentLng; }
    public void setCurrentLng(double currentLng) { this.currentLng = currentLng; }

    public double getSpeedKmH() { return speedKmH; }
    public void setSpeedKmH(double speedKmH) { this.speedKmH = speedKmH; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public int getProgressPercent() { return progressPercent; }
    public void setProgressPercent(int progressPercent) { this.progressPercent = progressPercent; }

    public double getTemperatureCelsius() { return temperatureCelsius; }
    public void setTemperatureCelsius(double temperatureCelsius) {
        this.temperatureCelsius = temperatureCelsius;
        checkSensors();
    }

    public double getHumidityPercent() { return humidityPercent; }
    public void setHumidityPercent(double humidityPercent) { this.humidityPercent = humidityPercent; }

    public double getShockGForce() { return shockGForce; }
    public void setShockGForce(double shockGForce) {
        this.shockGForce = shockGForce;
        checkSensors();
    }

    public boolean isDoorLocked() { return doorLocked; }
    public void setDoorLocked(boolean doorLocked) {
        this.doorLocked = doorLocked;
        checkSensors();
    }

    public String getLastUpdated() { return lastUpdated; }
    public void setLastUpdated(String lastUpdated) { this.lastUpdated = lastUpdated; }

    public boolean isAlertTriggered() { return alertTriggered; }
    public void setAlertTriggered(boolean alertTriggered) { this.alertTriggered = alertTriggered; }

    public String getAlertMessage() { return alertMessage; }
    public void setAlertMessage(String alertMessage) { this.alertMessage = alertMessage; }

    public String getCargoDescription() { return cargoDescription; }
    public void setCargoDescription(String cargoDescription) { this.cargoDescription = cargoDescription; }

    public double getCargoValueVnd() { return cargoValueVnd; }
    public void setCargoValueVnd(double cargoValueVnd) { this.cargoValueVnd = cargoValueVnd; }
}
