package com.dacn.techstore.dto;

import com.dacn.techstore.model.Container;
import com.dacn.techstore.model.Warehouse;
import java.util.List;

public class IoTTrackingDTO {

    public static class IoTNetworkOverview {
        private int totalWarehouses;
        private int totalContainers;
        private int activeInTransit;
        private int totalAlerts;
        private List<Warehouse> warehouses;
        private List<Container> containers;

        public int getTotalWarehouses() { return totalWarehouses; }
        public void setTotalWarehouses(int totalWarehouses) { this.totalWarehouses = totalWarehouses; }

        public int getTotalContainers() { return totalContainers; }
        public void setTotalContainers(int totalContainers) { this.totalContainers = totalContainers; }

        public int getActiveInTransit() { return activeInTransit; }
        public void setActiveInTransit(int activeInTransit) { this.activeInTransit = activeInTransit; }

        public int getTotalAlerts() { return totalAlerts; }
        public void setTotalAlerts(int totalAlerts) { this.totalAlerts = totalAlerts; }

        public List<Warehouse> getWarehouses() { return warehouses; }
        public void setWarehouses(List<Warehouse> warehouses) { this.warehouses = warehouses; }

        public List<Container> getContainers() { return containers; }
        public void setContainers(List<Container> containers) { this.containers = containers; }
    }

    public static class IoTAnomalyTrigger {
        private String containerCode;
        private String anomalyType; // "OVERHEAT", "SHOCK_IMPACT", "DOOR_OPEN", "RESOLVE"

        public String getContainerCode() { return containerCode; }
        public void setContainerCode(String containerCode) { this.containerCode = containerCode; }

        public String getAnomalyType() { return anomalyType; }
        public void setAnomalyType(String anomalyType) { this.anomalyType = anomalyType; }
    }
}
