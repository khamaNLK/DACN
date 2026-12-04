package com.dacn.techstore.service;

import com.dacn.techstore.dto.PCBuildDTO;
import com.dacn.techstore.model.Product;
import com.dacn.techstore.repository.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class PCBuilderService {

    @Autowired
    private DataStore dataStore;

    public PCBuildDTO.CompatibilityCheckResult checkCompatibility(PCBuildDTO.BuildSelection sel) {
        PCBuildDTO.CompatibilityCheckResult res = new PCBuildDTO.CompatibilityCheckResult();
        Map<String, Product> selectedMap = new HashMap<>();

        Product cpu = getProduct(sel.getCpuId());
        Product mb = getProduct(sel.getMainboardId());
        Product ram = getProduct(sel.getRamId());
        Product gpu = getProduct(sel.getGpuId());
        Product ssd = getProduct(sel.getStorageId());
        Product psu = getProduct(sel.getPsuId());
        Product pcCase = getProduct(sel.getCaseId());
        Product cooler = getProduct(sel.getCoolerId());

        if (cpu != null) selectedMap.put("CPU", cpu);
        if (mb != null) selectedMap.put("MAINBOARD", mb);
        if (ram != null) selectedMap.put("RAM", ram);
        if (gpu != null) selectedMap.put("GPU", gpu);
        if (ssd != null) selectedMap.put("STORAGE", ssd);
        if (psu != null) selectedMap.put("PSU", psu);
        if (pcCase != null) selectedMap.put("CASE", pcCase);
        if (cooler != null) selectedMap.put("COOLER", cooler);

        res.setSelectedComponents(selectedMap);

        // 1. Calculate Total Cost
        double totalCost = 0;
        for (Product p : selectedMap.values()) {
            if (ram != null && p.getId().equals(ram.getId())) {
                totalCost += p.getPrice() * Math.max(1, sel.getRamQty());
            } else {
                totalCost += p.getPrice();
            }
        }
        res.setTotalPrice(totalCost);

        // 2. Rule: CPU vs Mainboard Socket
        if (cpu != null && mb != null) {
            if (cpu.getSocket() != null && mb.getSocket() != null) {
                if (!cpu.getSocket().equalsIgnoreCase(mb.getSocket())) {
                    res.setCompatible(false);
                    res.getErrorMessages().add(String.format(
                            "XUNG ĐỘT SOCKET: Vi xử lý %s sử dụng socket [%s], nhưng Bo mạch chủ %s lại sử dụng socket [%s]. Hai linh kiện này hoàn toàn không thể lắp ghép cùng nhau!",
                            cpu.getName(), cpu.getSocket(), mb.getName(), mb.getSocket()
                    ));
                }
            }
        }

        // 3. Rule: Mainboard RAM Type vs RAM Module
        if (mb != null && ram != null) {
            if (mb.getRamType() != null && ram.getRamType() != null) {
                if (!mb.getRamType().equalsIgnoreCase(ram.getRamType())) {
                    res.setCompatible(false);
                    res.getErrorMessages().add(String.format(
                            "XUNG ĐỘT BỘ NHỚ RAM: Bo mạch chủ %s yêu cầu chuẩn khe cắm RAM [%s], nhưng thanh RAM bạn chọn %s là chuẩn [%s]. Không thể cắm vừa khe RAM!",
                            mb.getName(), mb.getRamType(), ram.getName(), ram.getRamType()
                    ));
                }
            }
        }

        // 4. Rule: Mainboard Form Factor vs Case Form Factor (ATX > Micro-ATX > Mini-ITX)
        if (mb != null && pcCase != null && mb.getFormFactor() != null && pcCase.getFormFactor() != null) {
            int mbRank = formFactorRank(mb.getFormFactor());
            int caseRank = formFactorRank(pcCase.getFormFactor());
            if (mbRank > caseRank) {
                res.setCompatible(false);
                res.getErrorMessages().add(String.format(
                        "XUNG ĐỘT KÍCH THƯỚC: Bo mạch chủ %s chuẩn [%s] lớn hơn khoang hỗ trợ tối đa [%s] của vỏ Case %s!",
                        mb.getName(), mb.getFormFactor(), pcCase.getFormFactor(), pcCase.getName()
                ));
            }
        }

        // 5. Rule: GPU Length vs Case Max VGA Length Clearance
        if (gpu != null && pcCase != null) {
            if (gpu.getVgaLengthMm() > 0 && pcCase.getCaseMaxVgaLengthMm() > 0) {
                if (gpu.getVgaLengthMm() > pcCase.getCaseMaxVgaLengthMm()) {
                    res.setCompatible(false);
                    res.getErrorMessages().add(String.format(
                            "XUNG ĐỘT CHIỀU DÀI VGA: Card đồ họa %s dài %d mm, vượt quá khoang lắp đặt tối đa (%d mm) của vỏ Case %s. Card sẽ bị cấn quạt hoặc khung case!",
                            gpu.getName(), gpu.getVgaLengthMm(), pcCase.getCaseMaxVgaLengthMm(), pcCase.getName()
                    ));
                }
            }
        }

        // 6. Rule: Cooler Socket Compatibility
        if (cpu != null && cooler != null) {
            if (cooler.getSocket() != null && cpu.getSocket() != null) {
                if (!cooler.getSocket().contains(cpu.getSocket())) {
                    res.setCompatible(false);
                    res.getErrorMessages().add(String.format(
                            "XUNG ĐỘT TẢN NHIỆT: Tản nhiệt CPU %s không đi kèm ngàm gắn cho socket [%s] của chip %s!",
                            cooler.getName(), cpu.getSocket(), cpu.getName()
                    ));
                }
            }
        }

        // 7. TDP and PSU Wattage Calculation
        int totalTdp = 50; // base motherboard + fans
        if (cpu != null) totalTdp += cpu.getTdpWatt() > 0 ? cpu.getTdpWatt() : 65;
        if (gpu != null) totalTdp += gpu.getTdpWatt() > 0 ? gpu.getTdpWatt() : 115;
        if (ssd != null) totalTdp += ssd.getTdpWatt() > 0 ? ssd.getTdpWatt() : 10;
        if (ram != null) totalTdp += (sel.getRamQty() > 0 ? sel.getRamQty() : 1) * 15;

        res.setEstimatedTotalTdpWatt(totalTdp);
        // Real-world PSU efficiency headroom: 35% safety margin rounded up to 50W, min +150W
        int recommendedPsu = Math.max(totalTdp + 150, (int) (Math.ceil((totalTdp * 1.35) / 50.0) * 50));
        res.setRecommendedPsuWatt(recommendedPsu);

        if (psu != null) {
            int selectedWatt = psu.getPsuWattage();
            res.setSelectedPsuWatt(selectedWatt);
            if (selectedWatt < totalTdp) {
                res.setCompatible(false);
                res.getErrorMessages().add(String.format(
                        "NGUỒN PSU KHÔNG ĐỦ CÔNG SUẤT: Toàn bộ dàn máy tiêu thụ công suất ước tính %d W ở mức tải cao, nhưng bộ nguồn %s chỉ cung cấp %d W. Sẽ gây sập nguồn, quá tải và cháy nổ linh kiện!",
                        totalTdp, psu.getName(), selectedWatt
                ));
            } else if (selectedWatt < recommendedPsu) {
                res.getWarningMessages().add(String.format(
                        "CẢNH BÁO NGUỒN: Bộ nguồn %d W đủ chạy nhưng mức dự phòng (headroom) chỉ có %d W. Khuyến nghị nên chọn nguồn tối thiểu %d W (chuẩn hiệu suất 80 Plus) để vận hành bền bỉ.",
                        selectedWatt, (selectedWatt - totalTdp), recommendedPsu
                ));
            }
        }

        // 7B. Rule 07: CPU vs GPU Bottleneck Balance Warning
        if (cpu != null && gpu != null && cpu.getPrice() > 0 && gpu.getPrice() > 0) {
            if (gpu.getPrice() > cpu.getPrice() * 3.5) {
                res.getWarningMessages().add(String.format(
                        "CẢNH BÁO NGHẼN CỔ CHAI (CPU BOTTLENECK): Card đồ họa %s quá mạnh so với vi xử lý %s. Khuyến nghị nâng cấp CPU để phát huy tối đa hiệu năng GPU ở 1080p/2K.",
                        gpu.getName(), cpu.getName()
                ));
            } else if (cpu.getPrice() > gpu.getPrice() * 2.5) {
                res.getWarningMessages().add(String.format(
                        "CẢNH BÁO CÂN BẰNG CẤU HÌNH (GPU BOTTLENECK): Vi xử lý %s mạnh vượt trội so với card %s. Nếu mục đích chơi game 2K/4K, bạn nên cân nhắc nâng cấp VGA.",
                        cpu.getName(), gpu.getName()
                ));
            }
        }

        // 7C. Stock availability check for chosen components
        for (Product p : selectedMap.values()) {
            if (p.getTotalStock() <= 0) {
                res.getWarningMessages().add("CẢNH BÁO TỒN KHO: Linh kiện [" + p.getName() + "] hiện tạm hết hàng trên 5 kho — vui lòng chọn linh kiện thay thế hoặc chờ nhập kho!");
            }
        }

        // 8. Performance Benchmark Score Estimation (1,000 - 15,000 pts)
        int score = 1500;
        if (cpu != null) score += (cpu.getPrice() / 1000000) * 450;
        if (gpu != null) score += (gpu.getPrice() / 1000000) * 550;
        if (ram != null) score += (ram.getPrice() / 1000000) * 200;
        if (ssd != null) score += (ssd.getPrice() / 1000000) * 150;
        res.setBenchmarkScore(Math.min(15000, score));

        return res;
    }

    private int formFactorRank(String ff) {
        String s = ff.trim().toUpperCase(Locale.ROOT);
        if (s.contains("E-ATX") || s.contains("EATX")) return 4;
        if (s.contains("MINI-ITX") || s.contains("ITX")) return 1;
        if (s.contains("MICRO") || s.contains("M-ATX") || s.contains("MATX")) return 2;
        return 3; // Standard ATX / Mid-Tower
    }

    private Product getProduct(String id) {
        if (id == null || id.isEmpty()) return null;
        return dataStore.getProducts().get(id);
    }
}
