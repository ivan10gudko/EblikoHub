package project_z.demo.controllers.WheelControllers;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import project_z.demo.dto.WheelCurrentSettingsTitleDtos.WheelCurrentSettingsTitleCreateDto;
import project_z.demo.dto.WheelCurrentSettingsTitleDtos.WheelCurrentSettingsTitlePatchDto;
import project_z.demo.security.SecurityService;
import project_z.demo.services.WheelServices.WheelCurrentSettingsTitleService;

@RestController
@RequestMapping("/api/v1/wheel/settings/titles")
@RequiredArgsConstructor
public class WheelCurrentTitleController {

    private final WheelCurrentSettingsTitleService titleService;
    private final SecurityService securityService;

    @PostMapping
    public ResponseEntity<Void> addTitles(
            @RequestBody List<WheelCurrentSettingsTitleCreateDto> dtos) {
        UUID userId = securityService.getCurrentUserId();
        titleService.addTitlesToWheel(userId, dtos);
        return new ResponseEntity<>(HttpStatus.CREATED);
    }

    @PatchMapping
    public ResponseEntity<Void> updateMultipliers(
            @RequestBody List<@Valid WheelCurrentSettingsTitlePatchDto> dtos) {
        UUID userId = securityService.getCurrentUserId();
        titleService.updateMultipliers(userId, dtos);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> removeTitles(
            @RequestBody List<Long> titleIds) {
        UUID userId = securityService.getCurrentUserId();
        titleService.removeTitlesFromWheel(userId, titleIds);
        return new ResponseEntity<>(HttpStatus.OK);
    }
}
