package project_z.demo.services.WheelServices;

import java.util.List;
import java.util.UUID;
import project_z.demo.dto.WheelPresetTitleDtos.WheelPresetTitleCreateDto;
import project_z.demo.dto.WheelPresetTitleDtos.WheelPresetTitlePatchDto;

public interface WheelPresetTitleService {
    void addTitlesToPreset(UUID presetId, List<WheelPresetTitleCreateDto> dtos);
    void removeTitlesFromPreset(UUID presetId, List<Long> titleIds);
    void updateMultipliers(UUID presetId, List<WheelPresetTitlePatchDto> dtos);
}
