package com.dacn.techstore.dto;

import com.dacn.techstore.model.Product;
import java.util.Map;

public class AIAdvisorDTO {

    public static class AIBuildRequest {
        private double budgetVnd;
        private String usageType; // "GAMING_ESPORT", "GAMING_AAA", "DO_HOA_RENDER", "VAN_PHONG_HOC_TAP", "AI_DATA_SCIENCE"
        private String preferredCpuBrand; // "INTEL", "AMD", "ANY"

        public double getBudgetVnd() { return budgetVnd; }
        public void setBudgetVnd(double budgetVnd) { this.budgetVnd = budgetVnd; }

        public String getUsageType() { return usageType; }
        public void setUsageType(String usageType) { this.usageType = usageType; }

        public String getPreferredCpuBrand() { return preferredCpuBrand; }
        public void setPreferredCpuBrand(String preferredCpuBrand) { this.preferredCpuBrand = preferredCpuBrand; }
    }

    public static class AIBuildResponse {
        private String buildName;
        private double totalCost;
        private double requestedBudget;
        private double minimumBuildPrice;
        private boolean belowMinimumBudget;
        private String budgetWarningMessage;
        private int ramQty = 1;
        private String usageTitle;
        private String aiRationale;
        private Map<String, Product> selectedComponents;
        private Map<String, Integer> estimatedFps;
        private PCBuildDTO.CompatibilityCheckResult compatibility;

        public String getBuildName() { return buildName; }
        public void setBuildName(String buildName) { this.buildName = buildName; }

        public double getTotalCost() { return totalCost; }
        public void setTotalCost(double totalCost) { this.totalCost = totalCost; }

        public double getRequestedBudget() { return requestedBudget; }
        public void setRequestedBudget(double requestedBudget) { this.requestedBudget = requestedBudget; }

        public double getMinimumBuildPrice() { return minimumBuildPrice; }
        public void setMinimumBuildPrice(double minimumBuildPrice) { this.minimumBuildPrice = minimumBuildPrice; }

        public boolean isBelowMinimumBudget() { return belowMinimumBudget; }
        public void setBelowMinimumBudget(boolean belowMinimumBudget) { this.belowMinimumBudget = belowMinimumBudget; }

        public String getBudgetWarningMessage() { return budgetWarningMessage; }
        public void setBudgetWarningMessage(String budgetWarningMessage) { this.budgetWarningMessage = budgetWarningMessage; }

        public int getRamQty() { return ramQty; }
        public void setRamQty(int ramQty) { this.ramQty = ramQty; }

        public String getUsageTitle() { return usageTitle; }
        public void setUsageTitle(String usageTitle) { this.usageTitle = usageTitle; }

        public String getAiRationale() { return aiRationale; }
        public void setAiRationale(String aiRationale) { this.aiRationale = aiRationale; }

        public Map<String, Product> getSelectedComponents() { return selectedComponents; }
        public void setSelectedComponents(Map<String, Product> selectedComponents) { this.selectedComponents = selectedComponents; }

        public Map<String, Integer> getEstimatedFps() { return estimatedFps; }
        public void setEstimatedFps(Map<String, Integer> estimatedFps) { this.estimatedFps = estimatedFps; }

        public PCBuildDTO.CompatibilityCheckResult getCompatibility() { return compatibility; }
        public void setCompatibility(PCBuildDTO.CompatibilityCheckResult compatibility) { this.compatibility = compatibility; }
    }

    public static class AIChatRequest {
        private String message;

        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
    }

    public static class AIChatResponse {
        private String reply;
        private String intent;

        public AIChatResponse(String reply, String intent) {
            this.reply = reply;
            this.intent = intent;
        }

        public String getReply() { return reply; }
        public String getIntent() { return intent; }
    }
}
