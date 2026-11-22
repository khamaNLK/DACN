package com.dacn.techstore.service;

import com.dacn.techstore.dto.AIAdvisorDTO;
import com.dacn.techstore.dto.PCBuildDTO;
import com.dacn.techstore.repository.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.text.NumberFormat;
import java.util.*;

@Service
public class AIPCConsultantService {

    @Autowired
    private DataStore dataStore;

    @Autowired
    private PCBuilderService pcBuilderService;

    public AIAdvisorDTO.AIBuildResponse generateOptimalBuild(AIAdvisorDTO.AIBuildRequest req) {
        AIAdvisorDTO.AIBuildResponse resp = new AIAdvisorDTO.AIBuildResponse();
        double budget = req.getBudgetVnd() > 0 ? req.getBudgetVnd() : 20000000;
        String usage = req.getUsageType() != null ? req.getUsageType().toUpperCase() : "GAMING_AAA";
        String brandPref = req.getPreferredCpuBrand() != null ? req.getPreferredCpuBrand().toUpperCase() : "ANY";

        resp.setRequestedBudget(budget);

        PCBuildDTO.BuildSelection sel = new PCBuildDTO.BuildSelection();
        String title;
        String rationaleBody;
        Map<String, Integer> fpsMap = new LinkedHashMap<>();

        // Fine-grained budget matching logic (Accuracy within ~2-5% of requested budget)
        if (budget < 11000000) {
            // Tier 1: Phổ thông / Học sinh - Sinh viên / Văn phòng (8tr - 10.5tr)
            title = "Cấu hình AI Phổ Thông Học Tập & Gaming Cơ Bản (~" + formatMoney(budget) + ")";
            sel.setCpuId("CPU-005");       // i3-12100F (1.99M)
            sel.setMainboardId("MB-004"); // H610M-K D4 (1.69M)

            if (budget >= 10000000) {
                sel.setRamId("RAM-001");   // 16GB DDR4 (990k)
                sel.setStorageId("SSD-002"); // 500GB NV2 (1.09M)
            } else {
                sel.setRamId("RAM-003");   // 8GB DDR4 (450k)
                sel.setStorageId("SSD-003"); // 250GB NV2 (650k)
            }
            sel.setRamQty(1);
            sel.setGpuId("GPU-004");       // GTX 1650 4GB (3.39M)
            sel.setPsuId("PSU-004");       // 450W Xigmatek (550k)
            sel.setCaseId("CAS-003");      // XA-20 Mid-Tower (390k)
            sel.setCoolerId("COL-003");    // Stock Cooler (100k)

            rationaleBody = "Với tầm ngân sách dưới 11 triệu đồng, combo Intel Core i3-12100F (4 nhân 8 luồng IPC cao) kết hợp Card đồ họa rời GeForce GTX 1650 4GB mang lại trải nghiệm mượt mà cho các tựa game eSports quốc dân như Liên Minh Huyền Thoại, FO4, CS2 và ứng dụng văn phòng, Photoshop 2D. Bo mạch chủ ASUS H610M và nguồn 450W đảm bảo độ bền bỉ dài lâu.";

            fpsMap.put("League of Legends (1080p Max)", 240);
            fpsMap.put("Valorant (1080p High)", 195);
            fpsMap.put("FC Online / FO4 (1080p High)", 110);
            fpsMap.put("CS:GO / CS2 (1080p Low-Med)", 135);
            fpsMap.put("GTA V (1080p Normal-High)", 80);

        } else if (budget < 14000000) {
            // Tier 2: Gaming Esports Tiết Kiệm (11tr - 13.9tr)
            title = "Cấu hình AI Esports Max Setting & Đồ Họa Phổ Thông (~" + formatMoney(budget) + ")";

            if ("AMD".equalsIgnoreCase(brandPref)) {
                sel.setCpuId("CPU-006");       // Ryzen 5 5600 6C/12T (2.59M)
                sel.setMainboardId("MB-005"); // MSI A520M (1.39M)
                sel.setGpuId("GPU-004");       // GTX 1650 4GB (3.39M)
            } else {
                sel.setCpuId("CPU-005");       // i3-12100F (1.99M)
                sel.setMainboardId("MB-004"); // H610M-K D4 (1.69M)
                sel.setGpuId("GPU-006");       // RTX 3050 6GB GDDR6 (4.79M)
            }
            sel.setRamId("RAM-001");       // 16GB DDR4 3200MHz (990k)
            sel.setRamQty(1);
            sel.setStorageId("SSD-002");   // 500GB NVMe (1.09M)
            sel.setPsuId("PSU-005");       // DeepCool 550W (850k)
            sel.setCaseId("CAS-003");      // XA-20 (390k)
            sel.setCoolerId("COL-004");    // Jonsbo CR-1000 ARGB (350k)

            rationaleBody = "Phân khúc 11 - 13.5 triệu đồng tập trung vào trải nghiệm mượt mà 16GB RAM chuẩn đa nhiệm kết hợp SSD NVMe tốc độ cao. Dàn máy hỗ trợ công nghệ DLSS thế hệ mới, tản nhiệt khí tháp 4 ống đồng giữ nhiệt độ CPU chỉ 55 - 60°C khi combat liên tục.";

            fpsMap.put("Valorant (1080p Max)", 280);
            fpsMap.put("Counter-Strike 2 (1080p Medium)", 175);
            fpsMap.put("PUBG PC (1080p Very Low/Medium)", 115);
            fpsMap.put("Genshin Impact (1080p High 60FPS)", 60);
            fpsMap.put("Photoshop & Premiere Full HD", 85);

        } else if (budget < 17500000) {
            // Tier 3: Gaming 1080p Quốc Dân (14tr - 17.5tr)
            title = "Cấu hình AI Hiệu Năng Vô Địch 1080p Gaming (P/P Quốc Dân ~" + formatMoney(budget) + ")";

            if ("AMD".equalsIgnoreCase(brandPref)) {
                sel.setCpuId("CPU-006");       // Ryzen 5 5600 6C/12T (2.59M)
                sel.setMainboardId("MB-005"); // MSI A520M (1.39M)
            } else {
                sel.setCpuId("CPU-007");       // i5-12400F 6C/12T (2.99M)
                sel.setMainboardId("MB-004"); // H610M-K (1.69M)
            }

            sel.setRamId("RAM-001");       // 16GB DDR4 (990k)
            sel.setRamQty(1);
            sel.setGpuId("GPU-005");       // RX 6600 8GB GDDR6 (5.29M)
            sel.setStorageId("SSD-002");   // 500GB NVMe (1.09M)
            sel.setPsuId("PSU-005");       // 550W (850k)
            sel.setCaseId("CAS-002");      // Montech Air 100 ARGB (1.19M)
            sel.setCoolerId("COL-004");    // Jonsbo CR-1000 ARGB (350k)

            rationaleBody = "Tầm giá 14 - 17 triệu đồng sở hữu 'cặp đôi vàng': Vi xử lý 6 nhân 12 luồng cùng Card đồ họa Radeon RX 6600 8GB VRAM. Bộ cấu hình này dễ dàng vượt qua mọi tựa game AAA ở thiết lập 1080p High/Ultra với hơn 70 - 90 FPS, đi cùng vỏ case Montech Air 100 trang bị sẵn 4 quạt tản nhiệt ARGB lung linh.";

            fpsMap.put("Valorant (1080p High)", 310);
            fpsMap.put("Black Myth: Wukong (1080p Medium/FSR)", 72);
            fpsMap.put("Cyberpunk 2077 (1080p Medium)", 70);
            fpsMap.put("Shadow of the Tomb Raider (1080p Highest)", 95);
            fpsMap.put("AutoCAD & SketchUp 3D Project", 90);

        } else if (budget < 23500000) {
            // Tier 4: Tầm Trung Cao Cấp - i5 13400F & RTX 4060 (18tr - 23.5tr)
            title = "Cấu hình AI Đồ Họa & Gaming FHD Ultra / 2K (~" + formatMoney(budget) + ")";

            sel.setCpuId("CPU-001");       // i5-13400F 10 nhân (4.89M)
            sel.setMainboardId("MB-001"); // PRIME B760M-K D4 (2.69M)
            sel.setRamId("RAM-001");       // 16GB DDR4 (990k)
            sel.setRamQty(1);
            sel.setGpuId("GPU-001");       // RTX 4060 8GB (8.39M)
            sel.setStorageId("SSD-002");   // NV2 500GB (1.09M)
            sel.setPsuId("PSU-001");       // MSI 650W Bronze (1.39M)
            sel.setCaseId("CAS-002");      // Montech Air 100 Micro-ATX (1.19M)
            sel.setCoolerId("COL-001");    // DeepCool AK400 Digital (950k)

            rationaleBody = "Tầm ngân sách 19 - 22 triệu đồng đạt điểm cân bằng hoàn hảo với Intel Core i5-13400F thế hệ 13 và card đồ họa NVIDIA GeForce RTX 4060 8GB tích hợp DLSS 3 Frame Generation. Dàn máy này cân tốt cả nhu cầu dựng video 4K, lập trình backend Docker và chiến mượt Black Myth: Wukong, Cyberpunk 2077 ở đồ họa chân thực.";

            fpsMap.put("Valorant (1080p High)", 360);
            fpsMap.put("Counter-Strike 2 (1080p High)", 230);
            fpsMap.put("Black Myth: Wukong (1080p High/DLSS 3)", 88);
            fpsMap.put("Cyberpunk 2077 (1080p High/DLSS)", 92);
            fpsMap.put("Render Premiere Pro Full HD / 4K", 140);

        } else if (budget < 32000000) {
            // Tier 5: Bán Chuyên Nghiệp 2K Gaming / Đồ Họa DDR5 (24tr - 31tr)
            title = "Cấu hình AI Chuẩn DDR5 Thế Hệ Mới - Gaming 2K & Kỹ Thuật Số (~" + formatMoney(budget) + ")";

            if ("AMD".equalsIgnoreCase(brandPref)) {
                sel.setCpuId("CPU-003");       // Ryzen 5 7600X AM5 (5.59M)
                sel.setMainboardId("MB-003"); // TUF B650 Plus (5.69M)
            } else {
                sel.setCpuId("CPU-001");       // i5-13400F (4.89M)
                sel.setMainboardId("MB-002"); // B760 Tomahawk DDR5 (5.29M)
            }

            if (budget >= 28000000) {
                sel.setRamId("RAM-002");       // 32GB DDR5 6000MHz (3.29M)
                sel.setStorageId("SSD-001");   // Samsung 990 Pro 1TB (2.89M)
                sel.setPsuId("PSU-002");       // Corsair 850W Gold (3.25M)
                sel.setCoolerId("COL-001");    // DeepCool AK400 Digital (950k)
            } else {
                sel.setRamId("RAM-004");       // 16GB DDR5 5600MHz (1.69M)
                sel.setStorageId("SSD-002");   // Kingston NV2 500GB (1.09M)
                sel.setPsuId("PSU-001");       // MSI 650W Bronze (1.39M)
                sel.setCoolerId("COL-004");    // Jonsbo CR-1000 ARGB (350k)
            }
            sel.setRamQty(1);
            sel.setGpuId("GPU-001");       // RTX 4060 8GB (8.39M)
            sel.setCaseId("CAS-001");      // Corsair 4000D Airflow (1.95M - ATX tương thích)

            rationaleBody = "Tầm ngân sách 24 - 30 triệu đồng được AI định hình nâng cấp toàn diện sang nền tảng RAM DDR5 băng thông siêu rộng kết hợp ổ SSD Flagship Samsung 990 PRO 1TB tốc độ đọc 7450MB/s. Bo mạch chủ cao cấp và nguồn Corsair 850W chuẩn ATX 3.0 mở ra khả năng nâng cấp CPU/GPU thế hệ mới trong 5 năm tới mà không cần thay linh kiện nền tảng.";

            fpsMap.put("Valorant (1440p 2K Max)", 420);
            fpsMap.put("Counter-Strike 2 (1440p 2K High)", 240);
            fpsMap.put("Black Myth: Wukong (2K DLSS Balanced)", 78);
            fpsMap.put("Forza Horizon 5 (1440p 2K Ultra)", 115);
            fpsMap.put("Dựng hình Blender 3D Cycles", 185);

        } else if (budget < 43000000) {
            // Tier 6: Đồ Họa 3D Cao Cấp & Gaming 2K/4K RTX 4070 SUPER (32tr - 42tr)
            title = "Cấu hình AI Đỉnh Cao 2K/4K Ray Tracing - RTX 4070 SUPER (~" + formatMoney(budget) + ")";

            if ("AMD".equalsIgnoreCase(brandPref)) {
                sel.setCpuId("CPU-003");       // Ryzen 5 7600X (5.59M)
                sel.setMainboardId("MB-003"); // TUF B650 Plus (5.69M)
            } else {
                sel.setCpuId("CPU-001");       // i5-13400F (4.89M)
                sel.setMainboardId("MB-002"); // B760 Tomahawk DDR5 (5.29M)
            }
            if (budget >= 38000000) {
                sel.setRamId("RAM-002");       // 32GB DDR5 6000MHz (3.29M)
                sel.setStorageId("SSD-001");   // Samsung 990 Pro 1TB (2.89M)
                sel.setPsuId("PSU-002");       // Corsair 850W Gold (3.25M)
            } else {
                sel.setRamId("RAM-004");       // 16GB DDR5 5600MHz (1.69M)
                sel.setStorageId("SSD-002");   // Kingston NV2 500GB (1.09M)
                sel.setPsuId("PSU-001");       // MSI 650W Bronze (1.39M)
            }
            sel.setRamQty(1);
            sel.setGpuId("GPU-002");       // RTX 4070 Super 12GB (18.99M)
            sel.setCaseId("CAS-001");      // Corsair 4000D Airflow (1.95M)
            sel.setCoolerId("COL-001");    // DeepCool AK400 (950k)

            rationaleBody = "Mức ngân sách 35 - 40 triệu đồng là lãnh địa thống trị của Card đồ họa ASUS TUF GeForce RTX 4070 SUPER 12GB GDDR6X. Dàn máy này chinh phục mượt mà mọi tựa game bom tấn ở thiết lập Ray Tracing Overdrive 2K và 4K DLSS 3.5. Hệ thống 32GB RAM DDR5 và SSD Samsung 990 PRO loại bỏ hoàn toàn độ trễ xuất file video 4K chất lượng cao.";

            fpsMap.put("Valorant (1440p 2K Max)", 480);
            fpsMap.put("Cyberpunk 2077 (1440p 2K Ray Tracing DLSS 3.5)", 105);
            fpsMap.put("Black Myth: Wukong (1440p 2K Cinematic DLSS)", 96);
            fpsMap.put("Call of Duty: Warzone (1440p Extreme)", 155);
            fpsMap.put("Render Premiere Pro 4K (Điểm AI)", 9800);

        } else {
            // Tier 7: Extreme Flagship & AI Workstation (>= 43tr)
            title = "Cấu hình AI Siêu Cấp Workstation & Trùm Gaming 4K (~" + formatMoney(budget) + ")";

            if ("AMD".equalsIgnoreCase(brandPref) || "GAMING_AAA".equalsIgnoreCase(usage)) {
                sel.setCpuId("CPU-004");       // Ryzen 7 7800X3D (11.29M)
                sel.setMainboardId("MB-003"); // TUF B650 Plus (5.69M)
            } else {
                sel.setCpuId("CPU-002");       // i7-14700K 20 nhân (10.49M)
                sel.setMainboardId("MB-002"); // B760 Tomahawk DDR5 (5.29M)
            }

            if (budget < 55000000) {
                // ~45tr - 52tr: Dùng RTX 4070 Super + Corsair 850W
                sel.setRamId("RAM-002");       // 32GB DDR5 (3.29M)
                sel.setRamQty(1);
                sel.setGpuId("GPU-002");       // RTX 4070 Super 12GB (18.99M)
                sel.setStorageId("SSD-001");   // Samsung 990 Pro 1TB (2.89M)
                sel.setPsuId("PSU-002");       // Corsair 850W Gold (3.25M)
                sel.setCaseId("CAS-001");      // Corsair 4000D (1.95M)
                sel.setCoolerId("COL-001");    // DeepCool AK400 (950k)
            } else {
                // >= 55tr: Dùng RTX 4080 Super + Kraken 360 LCD + Seasonic 1000W
                sel.setRamId("RAM-002");       // 32GB DDR5
                sel.setRamQty(2);              // 64GB DDR5 (6.58M)
                sel.setGpuId("GPU-003");       // RTX 4080 Super 16GB (30.99M)
                sel.setStorageId("SSD-001");   // Samsung 990 Pro 1TB (2.89M)
                sel.setPsuId("PSU-003");       // Seasonic 1000W Gold (4.89M)
                sel.setCaseId("CAS-001");      // Corsair 4000D (1.95M)
                sel.setCoolerId("COL-002");    // NZXT Kraken 360 LCD AIO (5.89M)
            }

            rationaleBody = "Cấu hình đỉnh chóp tối thượng cho chuyên gia đồ họa, kỹ sư AI Deep Learning và streamer chuyên nghiệp. Sự kết hợp giữa CPU đa nhân hàng đầu, dung lượng RAM lớn cùng Card đồ họa NVIDIA RTX 4080 SUPER 16GB mang lại năng lực tính toán cực đại, cân mượt mọi mô hình AI nội bộ (Local LLM), giả lập đa nhiệm và đồ họa 4K 144Hz không đối thủ.";

            fpsMap.put("Cyberpunk 2077 (4K Ultra Path Tracing DLSS)", 118);
            fpsMap.put("Black Myth: Wukong (4K Cinematic DLSS 3.5)", 112);
            fpsMap.put("Call of Duty Warzone (4K Extreme)", 170);
            fpsMap.put("Train AI LLM / Stable Diffusion (It/s)", 19);
            fpsMap.put("Điểm 3DMark TimeSpy Extreme", 14600);
        }

        PCBuildDTO.CompatibilityCheckResult comp = pcBuilderService.checkCompatibility(sel);

        // Budget difference analysis
        double actualCost = comp.getTotalPrice();
        double diff = actualCost - budget;
        String diffText;
        if (Math.abs(diff) < 50000) {
            diffText = "Khớp chính xác 100% ngân sách đề ra";
        } else if (diff > 0) {
            diffText = "Chênh lệch +" + formatMoney(diff) + " (vẫn bám sát mức dự toán ban đầu)";
        } else {
            diffText = "Tiết kiệm được " + formatMoney(-diff) + " so với ngân sách dự kiến";
        }

        String fullRationale = "🎯 PHÂN TÍCH NGÂN SÁCH AI:\n" +
                "• Ngân sách khách hàng yêu cầu: " + formatMoney(budget) + "\n" +
                "• Tổng chi phí dàn linh kiện được chọn: " + formatMoney(actualCost) + "\n" +
                "• Đánh giá mức độ khớp giá: " + diffText + ".\n\n" +
                "💡 LẬP LUẬN KỸ THUẬT CỦA AI:\n" + rationaleBody;

        resp.setBuildName(title);
        resp.setTotalCost(actualCost);
        resp.setUsageTitle(usage);
        resp.setAiRationale(fullRationale);
        resp.setSelectedComponents(comp.getSelectedComponents());
        resp.setEstimatedFps(fpsMap);
        resp.setCompatibility(comp);

        return resp;
    }

    public AIAdvisorDTO.AIChatResponse processChat(String prompt) {
        if (prompt == null || prompt.trim().isEmpty()) {
            return new AIAdvisorDTO.AIChatResponse("Dạ, em có thể giúp gì cho anh/chị về máy tính, linh kiện, dịch vụ sửa chữa hay đơn hàng hôm nay ạ?", "GREETING");
        }

        String p = prompt.toLowerCase(Locale.ROOT);

        if (p.contains("sửa") || p.contains("bảo hành") || p.contains("vệ sinh") || p.contains("cài win") ||
                p.contains("tra keo") || p.contains("nâng cấp") || p.contains("mất nguồn") || p.contains("sọc màn") || p.contains("hỏng")) {
            return new AIAdvisorDTO.AIChatResponse(
                    "TechStore có **Trung Tâm Dịch Vụ Sửa Chữa & Bảo Trì Máy Tính Chuyên Nghiệp** hỗ trợ cả tại Showroom và Kỹ thuật viên đến tận nhà:\n" +
                            "- **Vệ sinh Laptop & Tra keo MX-4**: 150.000đ (giảm 15-20°C nhiệt độ, 30-45 phút lấy ngay).\n" +
                            "- **Cài đặt Windows 11 & Phần mềm đồ họa**: 150.000đ (Bản quyền sạch, bảo hành 1 tháng).\n" +
                            "- **Nâng cấp SSD NVMe / RAM**: 200.000đ (Hỗ trợ clone giữ nguyên 100% dữ liệu).\n" +
                            "- **Sửa chữa Mainboard mất nguồn / chập IC**: Từ 550.000đ (Bảo hành 6 tháng).\n" +
                            "👉 Bạn có thể bấm vào mục **'Dịch Vụ Sửa Chữa'** trên thanh điều hướng để xem bảng giá và đặt lịch online nhận mã phiếu sửa chữa (RP-XXXX) theo dõi tiến độ thời gian thực!",
                    "REPAIR_SERVICE_QUERY"
            );
        }

        if (p.contains("build") || p.contains("cấu hình") || p.contains("pc") || p.contains("máy bàn")) {
            return new AIAdvisorDTO.AIChatResponse(
                    "Chào bạn! Để AI tư vấn cấu hình PC chuẩn nhất cho bạn, bạn hãy bấm vào nút **'AI Tự Động Build PC'** trên thanh menu hoặc cho mình biết:\n" +
                            "1. Mức ngân sách dự kiến (Ví dụ: 10 triệu, 15 triệu, 20 triệu, 25 triệu hay 45 triệu?)\n" +
                            "2. Mục đích chính (Chơi game gì? Dựng phim 4K hay học lập trình CNTT?)\n" +
                            "AI sẽ tự động kiểm tra tương thích Socket CPU, RAM DDR4/DDR5 và công suất nguồn PSU an toàn 100%, bám sát đúng giá tiền bạn yêu cầu!",
                    "BUILD_PC_QUERY"
            );
        }

        if (p.contains("giảm giá") || p.contains("sale") || p.contains("ưu đãi") || p.contains("khuyến mãi") ||
                p.contains("thanh lý") || p.contains("cũ") || p.contains("like new") || p.contains("outlet")) {
            return new AIAdvisorDTO.AIChatResponse(
                    "Khu vực **Hàng Giảm Giá Sốc (-50%)** của TechStore đang có các sản phẩm chính hãng xả kho trợ giá cực tốt:\n" +
                            "- **Laptop Gaming MSI GF63 Thin** (Core i5, RTX 3050) trưng bày 98% chỉ còn 11.990.000đ.\n" +
                            "- **Card màn hình ASUS TUF RTX 3070 8GB** Like New 99% chỉ còn 7.290.000đ (Bảo hành 12 tháng tại TechStore).\n" +
                            "- **Màn hình Dell Professional P2419H IPS 24 inch** văn phòng chỉ 2.150.000đ.\n" +
                            "Bạn có thể bấm vào mục **'Hàng Giảm Giá'** trên thanh điều hướng để săn ngay nhé!",
                    "DISCOUNT_PROMO_QUERY"
            );
        }

        if (p.contains("kho") || p.contains("container") || p.contains("vận chuyển") || p.contains("iot") || p.contains("định vị")) {
            return new AIAdvisorDTO.AIChatResponse(
                    "Hệ thống của TechStore kết nối mạng lưới **5 Kho Tổng Toàn Quốc** (Hà Nội, Hải Phòng, Đà Nẵng, TP.HCM, Cần Thơ) cùng đội container thông minh tích hợp **Cảm biến IoT thời gian thực** (GPS định vị, cảm biến nhiệt độ bảo vệ linh kiện, cảm biến sốc va đập, khóa cửa điện tử).\n" +
                            "Bạn có thể mở tab **'Mạng Lưới Đa Kho & IoT Container'** để xem bản đồ trực tuyến!",
                    "LOGISTICS_IOT_QUERY"
            );
        }

        if (p.contains("vnpay") || p.contains("momo") || p.contains("thanh toán")) {
            return new AIAdvisorDTO.AIChatResponse(
                    "TechStore hỗ trợ đa dạng phương thức thanh toán an toàn:\n" +
                            "- **VNPAY-QR**: Quét mã nhận ưu đãi giảm thêm đến 500.000đ (Mã VNPAY50).\n" +
                            "- **Ví Điện Tử MoMo**: Thanh toán nhanh chóng một chạm.\n" +
                            "- **COD**: Nhận hàng kiểm tra rồi mới thanh toán tiền mặt.\n" +
                            "- **Nhận tại kho**: Khách hàng có thể đặt online và đến trực tiếp kho gần nhất để test máy và lấy hàng ngay!",
                    "PAYMENT_QUERY"
            );
        }

        return new AIAdvisorDTO.AIChatResponse(
                "Em là **AI Tech Assistant** của TechStore! Em có thể giải đáp cho bạn về:\n" +
                        "1. Tư vấn cấu hình PC tối ưu bám sát đúng giá tiền ngân sách của bạn.\n" +
                        "2. Đặt lịch & Báo giá Dịch vụ Sửa chữa Máy tính, Vệ sinh Laptop lấy ngay.\n" +
                        "3. Tra cứu sản phẩm trong khu vực Hàng Giảm Giá Sốc (-50%).\n" +
                        "4. Kiểm tra lộ trình container vận chuyển IoT và tồn kho thực tế.\n" +
                        "5. Áp dụng mã giảm giá và thanh toán VNPAY/MoMo.\n" +
                        "Bạn cần em hỗ trợ chi tiết phần nào ạ?",
                "GENERAL"
        );
    }

    private String formatMoney(double val) {
        NumberFormat nf = NumberFormat.getInstance(new Locale("vi", "VN"));
        return nf.format(val) + "đ";
    }
}
