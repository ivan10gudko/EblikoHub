package project_z.demo.services.WheelServices;

import java.util.List;
import java.util.UUID;
import project_z.demo.dto.WheelCurrentSettingsTitleDtos.WheelCurrentSettingsTitleCreateDto;
import project_z.demo.dto.WheelCurrentSettingsTitleDtos.WheelCurrentSettingsTitlePatchDto;

public interface WheelCurrentSettingsTitleService {
    void addTitlesToWheel(UUID userId, List<WheelCurrentSettingsTitleCreateDto> dtos);
    void removeTitlesFromWheel(UUID userId, List<Long> titleIds);
    void updateMultipliers(UUID userId, List<WheelCurrentSettingsTitlePatchDto> dtos);
}