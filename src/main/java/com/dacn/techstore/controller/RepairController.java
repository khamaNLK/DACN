package com.dacn.techstore.controller;

import com.dacn.techstore.dto.RepairBookingDTO;
import com.dacn.techstore.model.RepairTicket;
import com.dacn.techstore.service.RepairService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/repair")
@CrossOrigin(origins = "*")
public class RepairController {

    @Autowired
    private RepairService repairService;

    @GetMapping("/packages")
    public ResponseEntity<List<RepairBookingDTO.RepairPackageInfo>> getPackages() {
        return ResponseEntity.ok(repairService.getAllPackages());
    }

    @PostMapping("/book")
    public ResponseEntity<RepairTicket> bookRepair(@RequestBody RepairBookingDTO.BookingRequest req) {
        return ResponseEntity.ok(repairService.bookTicket(req));
    }

    @GetMapping("/track/{code}")
    public ResponseEntity<?> trackTicket(@PathVariable String code) {
        RepairTicket ticket = repairService.getTicketByCode(code);
        if (ticket == null) {
            return ResponseEntity.status(404).body(java.util.Collections.singletonMap("message", "Không tìm thấy mã phiếu sửa chữa [" + code + "]. Vui lòng kiểm tra lại mã trên phiếu hẹn!"));
        }
        return ResponseEntity.ok(ticket);
    }

    @GetMapping("/tickets")
    public ResponseEntity<List<RepairTicket>> getAllTickets() {
        return ResponseEntity.ok(repairService.getAllTickets());
    }
}
