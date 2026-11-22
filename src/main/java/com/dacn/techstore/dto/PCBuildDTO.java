package com.dacn.techstore.dto;

import com.dacn.techstore.model.Product;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

public class PCBuildDTO {

    public static class BuildSelection {
        private String cpuId;
        private String mainboardId;
        private String ramId;
        private int ramQty = 1;
        private String gpuId;
        private String storageId;
        private String psuId;
        private String caseId;
        private String coolerId;

        public String getCpuId() { return cpuId; }
        public void setCpuId(String cpuId) { this.cpuId = cpuId; }

        public String getMainboardId() { return mainboardId; }
        public void setMainboardId(String mainboardId) { this.mainboardId = mainboardId; }

        public String getRamId() { return ramId; }
        public void setRamId(String ramId) { this.ramId = ramId; }

        public int getRamQty() { return ramQty; }
        public void setRamQty(int ramQty) { this.ramQty = ramQty; }

        public String getGpuId() { return gpuId; }
        public void setGpuId(String gpuId) { this.gpuId = gpuId; }

        public String getStorageId() { return storageId; }
        public void setStorageId(String storageId) { this.storageId = storageId; }

        public String getPsuId() { return psuId; }
        public void setPsuId(String psuId) { this.psuId = psuId; }

        public String getCaseId() { return caseId; }
        public void setCaseId(String caseId) { this.caseId = caseId; }

        public String getCoolerId() { return coolerId; }
        public void setCoolerId(String coolerId) { this.coolerId = coolerId; }
    }

    public static class CompatibilityCheckResult {
        private boolean compatible = true;
        private List<String> errorMessages = new ArrayList<>();
        private List<String> warningMessages = new ArrayList<>();
        private int estimatedTotalTdpWatt = 0;
        private int recommendedPsuWatt = 0;
        private int selectedPsuWatt = 0;
        private double totalPrice = 0;
        private int benchmarkScore = 0;
        private Map<String, Product> selectedComponents;

        public boolean isCompatible() { return compatible; }
        public void setCompatible(boolean compatible) { this.compatible = compatible; }

        public List<String> getErrorMessages() { return errorMessages; }
        public void setErrorMessages(List<String> errorMessages) { this.errorMessages = errorMessages; }

        public List<String> getWarningMessages() { return warningMessages; }
        public void setWarningMessages(List<String> warningMessages) { this.warningMessages = warningMessages; }

        public int getEstimatedTotalTdpWatt() { return estimatedTotalTdpWatt; }
        public void setEstimatedTotalTdpWatt(int estimatedTotalTdpWatt) { this.estimatedTotalTdpWatt = estimatedTotalTdpWatt; }

        public int getRecommendedPsuWatt() { return recommendedPsuWatt; }
        public void setRecommendedPsuWatt(int recommendedPsuWatt) { this.recommendedPsuWatt = recommendedPsuWatt; }

        public int getSelectedPsuWatt() { return selectedPsuWatt; }
        public void setSelectedPsuWatt(int selectedPsuWatt) { this.selectedPsuWatt = selectedPsuWatt; }

        public double getTotalPrice() { return totalPrice; }
        public void setTotalPrice(double totalPrice) { this.totalPrice = totalPrice; }

        public int getBenchmarkScore() { return benchmarkScore; }
        public void setBenchmarkScore(int benchmarkScore) { this.benchmarkScore = benchmarkScore; }

        public Map<String, Product> getSelectedComponents() { return selectedComponents; }
        public void setSelectedComponents(Map<String, Product> selectedComponents) { this.selectedComponents = selectedComponents; }
    }
}
