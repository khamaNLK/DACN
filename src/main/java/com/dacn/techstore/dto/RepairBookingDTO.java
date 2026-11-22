package com.dacn.techstore.dto;

public class RepairBookingDTO {

    public static class BookingRequest {
        private String customerName;
        private String phoneNumber;
        private String email;
        private String deviceType;
        private String deviceBrandModel;
        private String packageId;
        private String issueDescription;
        private String receiveMethod;
        private String customerAddress;
        private String appointmentDate;
        private String appointmentSlot;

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
    }

    public static class RepairPackageInfo {
        private String id;
        private String name;
        private String category;
        private double price;
        private String duration;
        private String warranty;
        private String description;
        private String icon;

        public RepairPackageInfo() {}

        public RepairPackageInfo(String id, String name, String category, double price, String duration, String warranty, String description, String icon) {
            this.id = id;
            this.name = name;
            this.category = category;
            this.price = price;
            this.duration = duration;
            this.warranty = warranty;
            this.description = description;
            this.icon = icon;
        }

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }

        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }

        public double getPrice() { return price; }
        public void setPrice(double price) { this.price = price; }

        public String getDuration() { return duration; }
        public void setDuration(String duration) { this.duration = duration; }

        public String getWarranty() { return warranty; }
        public void setWarranty(String warranty) { this.warranty = warranty; }

        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }

        public String getIcon() { return icon; }
        public void setIcon(String icon) { this.icon = icon; }
    }
}
