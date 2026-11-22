package com.dacn.techstore.controller;

import com.dacn.techstore.dto.AIAdvisorDTO;
import com.dacn.techstore.dto.PCBuildDTO;
import com.dacn.techstore.service.AIPCConsultantService;
import com.dacn.techstore.service.PCBuilderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/pc-builder")
@CrossOrigin(origins = "*")
public class PCBuilderController {

    @Autowired
    private PCBuilderService pcBuilderService;

    @Autowired
    private AIPCConsultantService aiPCConsultantService;

    @PostMapping("/check")
    public ResponseEntity<PCBuildDTO.CompatibilityCheckResult> checkCompatibility(@RequestBody PCBuildDTO.BuildSelection selection) {
        return ResponseEntity.ok(pcBuilderService.checkCompatibility(selection));
    }

    @PostMapping("/ai-recommend")
    public ResponseEntity<AIAdvisorDTO.AIBuildResponse> aiRecommend(@RequestBody AIAdvisorDTO.AIBuildRequest request) {
        return ResponseEntity.ok(aiPCConsultantService.generateOptimalBuild(request));
    }

    @PostMapping("/ai-chat")
    public ResponseEntity<AIAdvisorDTO.AIChatResponse> aiChat(@RequestBody AIAdvisorDTO.AIChatRequest request) {
        return ResponseEntity.ok(aiPCConsultantService.processChat(request.getMessage()));
    }
}
