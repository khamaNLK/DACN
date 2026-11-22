package com.dacn.techstore.model;

public class RepairTicket {
    private String id; // RP-20261029-001
    private String customerName;
    private String phoneNumber;
    private String email;
    private String deviceType; // PC_DESKTOP, LAPTOP, MONITOR, COMPONENT
    private String deviceBrandModel;
    private String packageId;
    private String packageName;
    private double estimatedCost;
    private String issueDescription;
    private String receiveMethod; // TAI_SHOWROOM, TAN_NOI
    private String customerAddress;
    private String appointmentDate;
    private String appointmentSlot;
    private String status; // TIEP_NHAN, DANG_CHAN_DOAN, DANG_SUA_CHUA, KIEM_THU_QA, SAN_SANG_TRA
    private String statusMessage;
    private String technicianName;
    private String technicianNotes;
    private String createdAt;
    private String estimatedCompletion;

    public RepairTicket() {}

    public RepairTicket(String id, String customerName, String phoneNumber, String email, String deviceType,
                        String deviceBrandModel, String packageId, String packageName, double estimatedCost,
                        String issueDescription, String receiveMethod, String customerAddress,
                        String appointmentDate, String appointmentSlot, String status, String statusMessage,
                        String technicianName, String technicianNotes, String createdAt, String estimatedCompletion) {
        this.id = id;
        this.customerName = customerName;
        this.phoneNumber = phoneNumber;
        this.email = email;
        this.deviceType = deviceType;
        this.deviceBrandModel = deviceBrandModel;
        this.packageId = packageId;
        this.packageName = packageName;
        this.estimatedCost = estimatedCost;
        this.issueDescription = issueDescription;
        this.receiveMethod = receiveMethod;
        this.customerAddress = customerAddress;
        this.appointmentDate = appointmentDate;
        this.appointmentSlot = appointmentSlot;
        this.status = status;
        this.statusMessage = statusMessage;
        this.technicianName = technicianName;
        this.technicianNotes = technicianNotes;
        this.createdAt = createdAt;
        this.estimatedCompletion = estimatedCompletion;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }

    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getDeviceType() { return deviceType; }
    public void setDeviceType(String deviceType) { this.deviceType = deviceType; }

    public String getDeviceBrandModel() { return deviceBrandModel; }
    public void setDeviceBrandModel(String deviceBrandModel) { this.deviceBrandModel = deviceBrandModel; }

    public String getPackageId() { return packageId; }
    public void setPackageId(String packageId) { this.packageId = packageId; }

    public String getPackageName() { return packageName; }
    public void setPackageName(String packageName) { this.packageName = packageName; }

    public double getEstimatedCost() { return estimatedCost; }
    public void setEstimatedCost(double estimatedCost) { this.estimatedCost = estimatedCost; }

    public String getIssueDescription() { return issueDescription; }
    public void setIssueDescription(String issueDescription) { this.issueDescription = issueDescription; }

    public String getReceiveMethod() { return receiveMethod; }
    public void setReceiveMethod(String receiveMethod) { this.receiveMethod = receiveMethod; }

    public String getCustomerAddress() { return customerAddress; }
    public void setCustomerAddress(String customerAddress) { this.customerAddress = customerAddress; }

    public String getAppointmentDate() { return appointmentDate; }
    public void setAppointmentDate(String appointmentDate) { this.appointmentDate = appointmentDate; }

    public String getAppointmentSlot() { return appointmentSlot; }
    public void setAppointmentSlot(String appointmentSlot) { this.appointmentSlot = appointmentSlot; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getStatusMessage() { return statusMessage; }
    public void setStatusMessage(String statusMessage) { this.statusMessage = statusMessage; }

    public String getTechnicianName() { return technicianName; }
    public void setTechnicianName(String technicianName) { this.technicianName = technicianName; }

    public String getTechnicianNotes() { return technicianNotes; }
    public void setTechnicianNotes(String technicianNotes) { this.technicianNotes = technicianNotes; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }

    public String getEstimatedCompletion() { return estimatedCompletion; }
    public void setEstimatedCompletion(String estimatedCompletion) { this.estimatedCompletion = estimatedCompletion; }
}
