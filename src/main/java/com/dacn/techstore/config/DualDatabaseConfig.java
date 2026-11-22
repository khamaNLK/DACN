package com.dacn.techstore.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

import jakarta.annotation.PostConstruct;

@Configuration
public class DualDatabaseConfig {

    @Value("${app.datasource.sqlserver.url:jdbc:sqlserver://localhost:1433;databaseName=TechStore_Transactions;encrypt=false}")
    private String sqlServerUrl;

    @Value("${app.datasource.postgresql.url:jdbc:postgresql://localhost:5432/techstore_logistics_gis}")
    private String postgresUrl;

    @Value("${app.datasource.mode:standalone-hybrid}")
    private String datasourceMode;

    @PostConstruct
    public void printConfig() {
        System.out.println("------------------------------------------------------------------");
        System.out.println("🔧 DUAL DATABASE ARCHITECTURE STATUS:");
        System.out.println("   [1] SQL Server (Transactional & E-Commerce DB): " + sqlServerUrl);
        System.out.println("       -> Chịu trách nhiệm: Users, Orders, Payments, PC Builds, Products");
        System.out.println("   [2] PostgreSQL / PostGIS (Spatial & IoT Telematics DB): " + postgresUrl);
        System.out.println("       -> Chịu trách nhiệm: Warehouses GIS, Container Fleet, IoT Sensor Logs");
        System.out.println("   [3] Operational Mode: " + datasourceMode);
        System.out.println("------------------------------------------------------------------");
    }

    public String getSqlServerUrl() { return sqlServerUrl; }
    public String getPostgresUrl() { return postgresUrl; }
    public String getDatasourceMode() { return datasourceMode; }
}
