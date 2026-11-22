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

# Stage 2: Runtime image siêu nhẹ
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Tạo user không có đặc quyền root để tăng tính bảo mật
RUN addgroup -S techstore && adduser -S techstore -G techstore
USER techstore

# Copy JAR từ builder stage
COPY --from=builder /app/target/techstore-app-1.0.0.jar app.jar

# Biến môi trường cổng mặc định cho Cloud (Render, Railway gán qua PORT)
ENV PORT=8080
EXPOSE 8080

# Chạy ứng dụng
ENTRYPOINT ["sh", "-c", "java -Dserver.port=${PORT:-8080} -Djava.security.egd=file:/dev/./urandom -jar app.jar"]
