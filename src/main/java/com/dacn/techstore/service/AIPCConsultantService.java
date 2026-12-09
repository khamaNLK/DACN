package com.dacn.techstore.service;

import com.dacn.techstore.dto.AIAdvisorDTO;
import com.dacn.techstore.dto.PCBuildDTO;
import com.dacn.techstore.model.Product;
import com.dacn.techstore.repository.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.text.NumberFormat;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AIPCConsultantService {

    @Autowired
    private DataStore dataStore;

    @Autowired
    private PCBuilderService pcBuilderService;

    private static class CandidateBuild {
        Product cpu, mb, ram, gpu, ssd, psu, pcCase, cooler;
        int ramQty;
        double totalPrice;
        double score;
    }

    private int formFactorRank(String ff) {
        if (ff == null) return 2;
        String f = ff.trim().toUpperCase(Locale.ROOT);
        if (f.contains("E-ATX") || f.contains("EATX")) return 4;
        if (f.contains("MINI-ITX") || f.contains("ITX")) return 1;
        if (f.contains("MICRO-ATX") || f.contains("M-ATX") || f.contains("MATX")) return 2;
        if (f.contains("ATX")) return 3;
        return 2;
    }

    private boolean isCaseCompatibleWithMb(Product pcCase, Product mb) {
        if (pcCase == null || mb == null) return true;
        if (pcCase.getFormFactor() == null || mb.getFormFactor() == null) return true;
        return formFactorRank(pcCase.getFormFactor()) >= formFactorRank(mb.getFormFactor());
    }

    private boolean isGpuCompatibleWithCase(Product gpu, Product pcCase) {
        if (gpu == null || pcCase == null) return true;
        if (gpu.getVgaLengthMm() <= 0 || pcCase.getVgaLengthMm() <= 0) return true;
        return gpu.getVgaLengthMm() <= pcCase.getVgaLengthMm();
    }

    private int computeRecommendedPsu(Product cpu, Product gpu, Product ssd) {
        int tdp = 60
                + (cpu != null ? cpu.getTdpWatt() : 0)
                + (gpu != null ? gpu.getTdpWatt() : 0)
                + (ssd != null ? ssd.getTdpWatt() : 0);
        int headroom = (int) (Math.ceil((tdp * 1.35) / 50.0) * 50);
        return Math.max(tdp + 150, headroom);
    }

    private List<Product> getPool(String category) {
        List<Product> all = dataStore.getProducts().values().stream()
                .filter(p -> category.equalsIgnoreCase(p.getCategory()) && p.getPrice() > 0)
                .sorted(Comparator.comparingDouble(Product::getPrice))
                .collect(Collectors.toList());
        List<Product> inStock = all.stream().filter(p -> p.getTotalStock() > 0).collect(Collectors.toList());
        return inStock.isEmpty() ? all : inStock;
    }

    private double scoreBuild(CandidateBuild b, double budget, String usage) {
        double ratio = b.totalPrice / Math.max(1.0, budget);
        // Strongly reward staying strictly below budget (e.g. 19.2M - 19.98M for 20M)
        // Closeness to budget dominates so 20M picks ~19.xM instead of 15M!
        double budgetClosenessScore = ratio * 1000.0;
        if (b.totalPrice < budget) {
            budgetClosenessScore += 18.0; // Prefer slightly below requested budget ("nhỏ hơn giá đưa ra 1 tí")
        }
        // Gentle penalty if price is too far below budget when closer options exist
        if (ratio < 0.90) {
            budgetClosenessScore -= (0.90 - ratio) * 400.0;
        }

        // Balance & performance quality bonus (tie-breaker within the top price band ~3-5%)
        double cpuGpuRatio = b.gpu.getPrice() / Math.max(1.0, b.cpu.getPrice());
        double balanceScore = 0.0;
        if (!"VAN_PHONG_HOC_TAP".equals(usage)) {
            if (cpuGpuRatio >= 0.85 && cpuGpuRatio <= 2.6) balanceScore += 22.0;
            else if (cpuGpuRatio > 3.5) balanceScore -= 35.0; // Avoid CPU bottleneck
            else if (cpuGpuRatio < 0.55) balanceScore -= 15.0;
        }

        double total = Math.max(1.0, b.totalPrice);
        double gpuShare = b.gpu.getPrice() / total;
        double cpuShare = b.cpu.getPrice() / total;
        double ramShare = (b.ram.getPrice() * b.ramQty) / total;
        double ssdShare = b.ssd.getPrice() / total;
        double usageBonus = 0.0;
        switch (usage) {
            case "GAMING_AAA":
            case "GAMING_ESPORT":
                usageBonus = gpuShare * 60.0 + cpuShare * 35.0 + ramShare * 15.0;
                break;
            case "DO_HOA_RENDER":
            case "AI_DATA_SCIENCE":
                usageBonus = cpuShare * 50.0 + gpuShare * 45.0 + ramShare * 35.0 + ssdShare * 20.0;
                break;
            case "VAN_PHONG_HOC_TAP":
                usageBonus = cpuShare * 45.0 + ssdShare * 35.0 + ramShare * 30.0 - gpuShare * 15.0;
                break;
            default:
                usageBonus = gpuShare * 45.0 + cpuShare * 40.0 + ramShare * 20.0;
        }

        // Prefer non-clearance retail parts slightly when prices are otherwise identical
        double retailBonus = b.gpu.isClearance() ? -12.0 : 4.0;
        // Prefer 16GB+ RAM over 8GB when budget >= 11M
        double ramBonus = 0.0;
        String ramCap = b.ram.getCapacity() != null ? b.ram.getCapacity().toUpperCase(Locale.ROOT) : "";
        if (budget >= 11000000 && ramCap.startsWith("8GB") && b.ramQty == 1) {
            ramBonus = -18.0;
        }

        return budgetClosenessScore + balanceScore + usageBonus + retailBonus + ramBonus;
    }

    public AIAdvisorDTO.AIBuildResponse generateOptimalBuild(AIAdvisorDTO.AIBuildRequest req) {
        AIAdvisorDTO.AIBuildResponse resp = new AIAdvisorDTO.AIBuildResponse();
        double budget = req.getBudgetVnd() > 0 ? req.getBudgetVnd() : 20000000;
        String usage = req.getUsageType() != null ? req.getUsageType().toUpperCase(Locale.ROOT) : "GAMING_AAA";
        String brandPref = req.getPreferredCpuBrand() != null ? req.getPreferredCpuBrand().toUpperCase(Locale.ROOT) : "ANY";

        resp.setRequestedBudget(budget);

        List<Product> allCpus = getPool("CPU");
        List<Product> cpus = allCpus;
        if ("INTEL".equals(brandPref) || "AMD".equals(brandPref)) {
            List<Product> filtered = allCpus.stream()
                    .filter(c -> brandPref.equalsIgnoreCase(c.getBrand()))
                    .collect(Collectors.toList());
            if (!filtered.isEmpty()) cpus = filtered;
        }
        List<Product> mbs = getPool("MAINBOARD");
        List<Product> rams = getPool("RAM");
        List<Product> gpus = getPool("GPU");
        List<Product> ssds = getPool("STORAGE");
        List<Product> psus = getPool("PSU");
        List<Product> cases = getPool("CASE");
        List<Product> coolers = getPool("COOLER");

        // Pre-build compatible (CPU, MB, RAM, ramQty) platforms
        List<CandidateBuild> platforms = new ArrayList<>();
        for (Product cpu : cpus) {
            for (Product mb : mbs) {
                if (cpu.getSocket() != null && mb.getSocket() != null
                        && !cpu.getSocket().equalsIgnoreCase(mb.getSocket())) continue;
                for (Product ram : rams) {
                    if (mb.getRamType() != null && ram.getRamType() != null
                            && !mb.getRamType().equalsIgnoreCase(ram.getRamType())) continue;
                    int maxRamQty = budget >= 45000000 ? 2 : 1;
                    for (int rq = 1; rq <= maxRamQty; rq++) {
                        CandidateBuild p = new CandidateBuild();
                        p.cpu = cpu;
                        p.mb = mb;
                        p.ram = ram;
                        p.ramQty = rq;
                        platforms.add(p);
                    }
                }
            }
        }

        // 1. Find the TRUE minimum compatible 8-component build & the best build <= budget
        CandidateBuild minBuild = null;
        CandidateBuild bestUnderBudget = null;
        CandidateBuild bestMaxSpec = null;

        for (CandidateBuild pf : platforms) {
            double pfPrice = pf.cpu.getPrice() + pf.mb.getPrice() + (pf.ram.getPrice() * pf.ramQty);

            // Compatible cases for this MB
            List<Product> validCases = new ArrayList<>();
            for (Product c : cases) {
                if (isCaseCompatibleWithMb(c, pf.mb)) validCases.add(c);
            }
            if (validCases.isEmpty()) continue;

            for (Product gpu : gpus) {
                double pGpu = pfPrice + gpu.getPrice();

                // Filter cases that fit this GPU length
                List<Product> gpuCases = new ArrayList<>();
                for (Product c : validCases) {
                    if (isGpuCompatibleWithCase(gpu, c)) gpuCases.add(c);
                }
                if (gpuCases.isEmpty()) continue;

                for (Product ssd : ssds) {
                    int reqPsu = computeRecommendedPsu(pf.cpu, gpu, ssd);
                    double pSsd = pGpu + ssd.getPrice();

                    for (Product psu : psus) {
                        if (psu.getPsuWattage() < reqPsu) continue;
                        double pPsu = pSsd + psu.getPrice();

                        for (Product pcCase : gpuCases) {
                            double pCase = pPsu + pcCase.getPrice();

                            for (Product cooler : coolers) {
                                double total = pCase + cooler.getPrice();

                                // Track absolute minimum valid compatible build (ramQty == 1)
                                if (pf.ramQty == 1 && (minBuild == null || total < minBuild.totalPrice)) {
                                    CandidateBuild mbCand = new CandidateBuild();
                                    mbCand.cpu = pf.cpu; mbCand.mb = pf.mb; mbCand.ram = pf.ram; mbCand.ramQty = 1;
                                    mbCand.gpu = gpu; mbCand.ssd = ssd; mbCand.psu = psu; mbCand.pcCase = pcCase; mbCand.cooler = cooler;
                                    mbCand.totalPrice = total;
                                    minBuild = mbCand;
                                }

                                // Track max-spec build (for very high budgets)
                                if (bestMaxSpec == null || total > bestMaxSpec.totalPrice) {
                                    CandidateBuild maxC = new CandidateBuild();
                                    maxC.cpu = pf.cpu; maxC.mb = pf.mb; maxC.ram = pf.ram; maxC.ramQty = pf.ramQty;
                                    maxC.gpu = gpu; maxC.ssd = ssd; maxC.psu = psu; maxC.pcCase = pcCase; maxC.cooler = cooler;
                                    maxC.totalPrice = total;
                                    bestMaxSpec = maxC;
                                }

                                // Track optimal build strictly <= requested budget
                                if (total <= budget) {
                                    CandidateBuild cand = new CandidateBuild();
                                    cand.cpu = pf.cpu; cand.mb = pf.mb; cand.ram = pf.ram; cand.ramQty = pf.ramQty;
                                    cand.gpu = gpu; cand.ssd = ssd; cand.psu = psu; cand.pcCase = pcCase; cand.cooler = cooler;
                                    cand.totalPrice = total;
                                    cand.score = scoreBuild(cand, budget, usage);
                                    if (bestUnderBudget == null || cand.score > bestUnderBudget.score) {
                                        bestUnderBudget = cand;
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        double minPrice = minBuild != null ? minBuild.totalPrice : 9210000;
        resp.setMinimumBuildPrice(minPrice);

        boolean isBelowMin = (bestUnderBudget == null || budget < minPrice);
        CandidateBuild chosen = isBelowMin ? minBuild : bestUnderBudget;
        if (chosen == null) {
            // Ultimate fallback if catalog empty
            chosen = bestMaxSpec;
        }

        PCBuildDTO.BuildSelection sel = new PCBuildDTO.BuildSelection();
        if (chosen != null) {
            sel.setCpuId(chosen.cpu.getId());
            sel.setMainboardId(chosen.mb.getId());
            sel.setRamId(chosen.ram.getId());
            sel.setRamQty(chosen.ramQty);
            sel.setGpuId(chosen.gpu.getId());
            sel.setStorageId(chosen.ssd.getId());
            sel.setPsuId(chosen.psu.getId());
            sel.setCaseId(chosen.pcCase.getId());
            sel.setCoolerId(chosen.cooler.getId());
        }

        PCBuildDTO.CompatibilityCheckResult comp = pcBuilderService.checkCompatibility(sel);
        double actualCost = comp.getTotalPrice();
        Map<String, Integer> fpsMap = estimateFpsForBuild(chosen);

        String title;
        String warningMsg = null;
        String fullRationale;

        if (isBelowMin) {
            resp.setBelowMinimumBudget(true);
            warningMsg = "Không thể tạo cấu hình PC với mức giá " + formatMoney(budget)
                    + " vì ngân sách này quá thấp so với tổng giá linh kiện tối thiểu hiện có ("
                    + formatMoney(minPrice) + "). Hệ thống AI đã tự động xây dựng cho bạn 01 bộ PC hoàn chỉnh, tương thích 100% ở mức giá tối thiểu ("
                    + formatMoney(actualCost) + ") để bạn tham khảo!";
            resp.setBudgetWarningMessage(warningMsg);

            title = "⚠️ Ngân sách quá thấp — Gợi ý Bộ PC Giá Tối Thiểu (" + formatMoney(actualCost) + ")";
            fullRationale = "⚠️ THÔNG BÁO NGÂN SÁCH QUÁ THẤP:\n"
                    + "• Ngân sách bạn nhập: " + formatMoney(budget) + " (không đủ để lắp đủ 8 linh kiện PC tương thích).\n"
                    + "• Mức giá tối thiểu để dựng một bộ PC hoàn chỉnh tại TechStore là: " + formatMoney(actualCost) + " (chênh thêm +" + formatMoney(actualCost - budget) + ").\n"
                    + "• AI đã tự động chọn bộ cấu hình giá thấp nhất có thể, đảm bảo tương thích 100% Socket, RAM, Case và công suất nguồn an toàn (+35% dự phòng).\n\n"
                    + "💡 CẤU HÌNH TỐI THIỂU ĐƯỢC ĐỀ XUẤT:\n"
                    + buildTechnicalRationale(chosen, usage);
        } else {
            resp.setBelowMinimumBudget(false);
            resp.setBudgetWarningMessage(null);

            double saved = budget - actualCost;
            double utilPct = (actualCost / Math.max(1.0, budget)) * 100.0;
            String tierLabel = getTierLabel(actualCost, usage);
            title = "Cấu hình AI " + tierLabel + " (" + formatMoney(actualCost) + " / Ngân sách " + formatMoney(budget) + ")";

            String diffText = saved > 0
                    ? String.format(Locale.US, "Thấp hơn ngân sách %s (tối ưu %.1f%% ngân sách đề ra)", formatMoney(saved), utilPct)
                    : "Khớp chính xác 100% ngân sách đề ra";

            fullRationale = "🎯 PHÂN TÍCH NGÂN SÁCH AI (TỐI ƯU SÁT GIÁ DƯỚI NGÂN SÁCH):\n"
                    + "• Ngân sách khách hàng yêu cầu: " + formatMoney(budget) + "\n"
                    + "• Tổng chi phí bộ PC AI tối ưu: " + formatMoney(actualCost) + "\n"
                    + "• Đánh giá khớp giá: " + diffText + ".\n\n"
                    + "💡 LẬP LUẬN KỸ THUẬT CỦA AI:\n"
                    + buildTechnicalRationale(chosen, usage);
        }

        resp.setBuildName(title);
        resp.setTotalCost(actualCost);
        resp.setRamQty(chosen != null ? chosen.ramQty : 1);
        resp.setUsageTitle(usage);
        resp.setAiRationale(fullRationale);
        resp.setSelectedComponents(comp.getSelectedComponents());
        resp.setEstimatedFps(fpsMap);
        resp.setCompatibility(comp);

        return resp;
    }

    private String getTierLabel(double cost, String usage) {
        if (cost < 13000000) return "Phổ Thông & Esports Tiết Kiệm";
        if (cost < 18000000) return "Gaming 1080p & Đa Nhiệm P/P";
        if (cost < 26000000) return "Gaming FHD Ultra / 2K & Đồ Họa";
        if (cost < 42000000) return "Chuẩn DDR5 Gaming 2K/4K & Sáng Tạo";
        return "Workstation & Flagship 4K Đỉnh Cao";
    }

    private String buildTechnicalRationale(CandidateBuild b, String usage) {
        if (b == null) return "Cấu hình PC đồng bộ kiểm định tương thích 100%.";
        String ramDesc = (b.ramQty > 1 ? (b.ramQty + "x ") : "") + b.ram.getName();
        return "Sự kết hợp giữa " + b.cpu.getName() + " + " + b.mb.getName() + " (" + b.mb.getSocket() + " / " + b.mb.getRamType() + ") cùng "
                + b.gpu.getName() + " và " + ramDesc + " mang lại hiệu năng tối đa trong đúng tầm giá cho nhu cầu " + usage
                + ". Bộ nguồn " + b.psu.getName() + " đạt chuẩn dự phòng ≥35% công suất, lắp vừa vặn trong vỏ " + b.pcCase.getName()
                + " kết hợp ổ cứng " + b.ssd.getName() + " và " + b.cooler.getName() + ".";
    }

    private Map<String, Integer> estimateFpsForBuild(CandidateBuild b) {
        Map<String, Integer> fps = new LinkedHashMap<>();
        if (b == null || b.gpu == null) return fps;
        double gp = b.gpu.getPrice();
        if (gp >= 28000000) {
            fps.put("Cyberpunk 2077 (4K Ultra DLSS)", 115);
            fps.put("Black Myth: Wukong (4K Cinematic)", 108);
            fps.put("Valorant (2K Max)", 540);
            fps.put("Render 4K / AI LLM", 220);
        } else if (gp >= 15000000) {
            fps.put("Valorant (2K Max)", 460);
            fps.put("Cyberpunk 2077 (2K RT DLSS)", 102);
            fps.put("Black Myth: Wukong (2K High)", 94);
            fps.put("CS2 (2K High)", 260);
        } else if (gp >= 7000000) {
            fps.put("Valorant (1080p Max)", 360);
            fps.put("CS2 (1080p High)", 230);
            fps.put("Black Myth: Wukong (1080p High/DLSS)", 88);
            fps.put("Cyberpunk 2077 (1080p High)", 92);
        } else if (gp >= 4500000) {
            fps.put("Valorant (1080p High)", 295);
            fps.put("CS2 (1080p Medium)", 180);
            fps.put("PUBG PC (1080p Medium)", 125);
            fps.put("Cyberpunk 2077 (1080p Med)", 72);
        } else {
            fps.put("League of Legends (1080p Max)", 240);
            fps.put("Valorant (1080p High)", 195);
            fps.put("FC Online / FO4 (1080p High)", 110);
            fps.put("CS2 (1080p Low-Med)", 135);
        }
        return fps;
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
                            "AI sẽ tự động tối ưu cấu hình có giá thấp hơn sát ngân sách của bạn (ví dụ 20 triệu → ~19.x triệu), kiểm tra tương thích 100% và tự cảnh báo nếu ngân sách thấp hơn bộ tối thiểu!",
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
                        "1. Tư vấn cấu hình PC tối ưu sát giá dưới ngân sách của bạn.\n" +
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
        return nf.format(Math.round(val)) + "đ";
    }
}
