# =========================================================================
# DOCKERFILE CHO TECHSTORE APP (SPRING BOOT 3.3.4 + JAVA 17)
# ĐỒ ÁN CHUYÊN NGÀNH CÔNG NGHỆ PHẦN MỀM - HCMUNRE
# SINH VIÊN: NGUYỄN LỮ KHÂM (MSSV: 1250080079)
# =========================================================================

# Stage 1: Build JAR bằng Maven
FROM maven:3.9.6-eclipse-temurin-17 AS builder
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn clean package -DskipTests

# Stage 2: Runtime image
FROM eclipse-temurin:17-jre
WORKDIR /app

# Tạo non-root user để tăng tính bảo mật
RUN useradd -ms /bin/bash techstore
USER techstore

# Copy JAR từ builder stage
COPY --from=builder /app/target/techstore-app-1.0.0.jar app.jar

# Cổng mặc định của Cloud (Render, Railway, Koyeb)
ENV PORT=8080
EXPOSE 8080

ENTRYPOINT ["sh", "-c", "java -Dserver.port=${PORT:-8080} -Djava.security.egd=file:/dev/./urandom -jar app.jar"]
