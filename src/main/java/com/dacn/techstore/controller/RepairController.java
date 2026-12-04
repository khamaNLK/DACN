package com.dacn.techstore.controller;

import com.dacn.techstore.dto.RepairBookingDTO;
import com.dacn.techstore.model.RepairTicket;
import com.dacn.techstore.service.RepairService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/repair")
@CrossOrigin(origins = "*")
public class RepairController {

    private static final Set<String> ADMIN_ROLES = Set.of("ROLE_ADMIN", "ROLE_WAREHOUSE_MANAGER", "ROLE_LOGISTICS");

    @Autowired
    private RepairService repairService;

    @GetMapping("/packages")
    public ResponseEntity<List<RepairBookingDTO.RepairPackageInfo>> getPackages() {
        return ResponseEntity.ok(repairService.getAllPackages());
    }

    @PostMapping("/book")
    public ResponseEntity<?> bookRepair(@RequestBody RepairBookingDTO.BookingRequest req) {
        try {
            return ResponseEntity.ok(repairService.bookTicket(req));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", ex.getMessage()));
        }
    }

    @GetMapping("/track/{code}")
    public ResponseEntity<?> trackTicket(@PathVariable String code) {
        RepairTicket ticket = repairService.getTicketByCode(code);
        if (ticket == null) {
            return ResponseEntity.status(404).body(Collections.singletonMap("message", "Không tìm thấy mã phiếu sửa chữa [" + code + "]. Vui lòng kiểm tra lại mã trên phiếu hẹn!"));
        }
        return ResponseEntity.ok(ticket);
    }

    @GetMapping("/tickets")
    public ResponseEntity<List<RepairTicket>> getAllTickets() {
        return ResponseEntity.ok(repairService.getAllTickets());
    }

    @PutMapping("/tickets/{id}/status")
    public ResponseEntity<?> updateTicketStatus(
            @PathVariable String id,
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "X-User-Role", required = false) String role) {
        if (role != null && !role.isEmpty() && !ADMIN_ROLES.contains(role.trim().toUpperCase(Locale.ROOT))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("success", false, "message", "Không có quyền cập nhật phiếu sửa chữa (403)!"));
        }
        String status = body.get("status");
        String statusMessage = body.get("statusMessage");
        RepairTicket updated = repairService.updateTicketStatus(id, status, statusMessage);
        if (updated == null) {
            return ResponseEntity.status(404).body(Map.of("success", false, "message", "Không tìm thấy phiếu sửa chữa " + id));
        }
        return ResponseEntity.ok(updated);
    }
}
