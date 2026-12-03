package com.dacn.techstore.service;

import com.dacn.techstore.dto.IoTTrackingDTO;
import com.dacn.techstore.model.Container;
import com.dacn.techstore.model.Warehouse;
import com.dacn.techstore.repository.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class IoTContainerService {

    @Autowired
    private DataStore dataStore;

    @Autowired
    private DatabasePersistenceService dbPersistenceService;

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("HH:mm:ss dd/MM/yyyy");

    public IoTTrackingDTO.IoTNetworkOverview getNetworkOverview() {
        IoTTrackingDTO.IoTNetworkOverview overview = new IoTTrackingDTO.IoTNetworkOverview();
        List<Warehouse> whList = new ArrayList<>(dataStore.getWarehouses().values());
        List<Container> ctList = new ArrayList<>(dataStore.getContainers().values());

        overview.setTotalWarehouses(whList.size());
        overview.setTotalContainers(ctList.size());
        overview.setWarehouses(whList);
        overview.setContainers(ctList);

        int active = 0;
        int alerts = 0;
        for (Container c : ctList) {
            c.checkSensors();
            if ("IN_TRANSIT".equals(c.getStatus())) active++;
            if (c.isAlertTriggered()) alerts++;
        }
        overview.setActiveInTransit(active);
        overview.setTotalAlerts(alerts);

        return overview;
    }

    public List<Container> getAllContainers() {
        return new ArrayList<>(dataStore.getContainers().values());
    }

    public Container getContainerByCode(String code) {
        return dataStore.getContainers().get(code);
    }

    public Map<String, Object> getThresholds() {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("maxTempCelsius", Container.MAX_TEMP_CELSIUS);
        map.put("minTempCelsius", Container.MIN_TEMP_CELSIUS);
        map.put("maxHumidityPercent", Container.MAX_HUMIDITY_PERCENT);
        map.put("maxShockGForce", Container.MAX_SHOCK_GFORCE);
        return map;
    }

    public Map<String, Object> updateThresholds(double maxTemp, double maxHumidity, double maxShock) {
        if (maxTemp >= 25.0 && maxTemp <= 70.0) {
            Container.MAX_TEMP_CELSIUS = Math.round(maxTemp * 10.0) / 10.0;
        }
        if (maxHumidity >= 50.0 && maxHumidity <= 98.0) {
            Container.MAX_HUMIDITY_PERCENT = Math.round(maxHumidity * 10.0) / 10.0;
        }
        if (maxShock >= 1.5 && maxShock <= 10.0) {
            Container.MAX_SHOCK_GFORCE = Math.round(maxShock * 10.0) / 10.0;
        }
        for (Container c : dataStore.getContainers().values()) {
            c.checkSensors();
            dbPersistenceService.syncContainerTelemetry(c);
        }
        return getThresholds();
    }

    public Container stepSimulation(String containerCode) {
        Container c = dataStore.getContainers().get(containerCode);
        if (c == null) return null;

        List<double[]> route = dataStore.getRouteForContainer(containerCode);
        int progress = (c.getProgressPercent() + 8) % 100;
        c.setProgressPercent(progress);

        // Smooth interpolation between waypoints along the container's dedicated route
        double exactPos = ((double) progress / 100.0) * (route.size() - 1);
        int idx1 = (int) Math.floor(exactPos);
        int idx2 = Math.min(idx1 + 1, route.size() - 1);
        double frac = exactPos - idx1;

        double lat = route.get(idx1)[0] + (route.get(idx2)[0] - route.get(idx1)[0]) * frac;
        double lng = route.get(idx1)[1] + (route.get(idx2)[1] - route.get(idx1)[1]) * frac;

        c.setCurrentLat(Math.round(lat * 10000.0) / 10000.0);
        c.setCurrentLng(Math.round(lng * 10000.0) / 10000.0);
        c.setSpeedKmH(Math.round((60.0 + Math.random() * 22.0) * 10.0) / 10.0);
        c.setLastUpdated(LocalDateTime.now().format(FORMATTER));

        // Realistic Vietnam highway container telemetry when nominal (25-33°C, 52-68% RH, 0.25-0.85G)
        if (!c.isAlertTriggered()) {
            double temp = 25.0 + Math.random() * 8.0;
            double hum = 52.0 + Math.random() * 16.0;
            double shock = 0.25 + Math.random() * 0.6;
            c.setTemperatureCelsius(Math.round(temp * 10.0) / 10.0);
            c.setHumidityPercent(Math.round(hum * 10.0) / 10.0);
            c.setShockGForce(Math.round(shock * 100.0) / 100.0);
        }

        c.checkSensors();
        dbPersistenceService.syncContainerTelemetry(c);
        return c;
    }

    public Container triggerAnomaly(String containerCode, String anomalyType) {
        Container c = dataStore.getContainers().get(containerCode);
        if (c == null) return null;

        c.setLastUpdated(LocalDateTime.now().format(FORMATTER));
        if ("OVERHEAT".equalsIgnoreCase(anomalyType)) {
            c.setTemperatureCelsius(Math.round((Container.MAX_TEMP_CELSIUS + 3.5) * 10.0) / 10.0);
        } else if ("HIGH_HUMIDITY".equalsIgnoreCase(anomalyType)) {
            c.setHumidityPercent(Math.round((Container.MAX_HUMIDITY_PERCENT + 6.5) * 10.0) / 10.0);
        } else if ("SHOCK_IMPACT".equalsIgnoreCase(anomalyType)) {
            c.setShockGForce(Math.round((Container.MAX_SHOCK_GFORCE + 0.8) * 100.0) / 100.0);
        } else if ("DOOR_OPEN".equalsIgnoreCase(anomalyType)) {
            c.setDoorLocked(false);
            c.setStatus("IN_TRANSIT");
        } else if ("RESOLVE".equalsIgnoreCase(anomalyType)) {
            c.setTemperatureCelsius(27.5);
            c.setHumidityPercent(58.0);
            c.setShockGForce(0.35);
            c.setDoorLocked(true);
            c.setAlertTriggered(false);
            c.setAlertMessage("Trạng thái an toàn. Đã giải quyết cảnh báo.");
        }

        c.checkSensors();
        dbPersistenceService.syncContainerTelemetry(c);
        return c;
    }
}
