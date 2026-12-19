package project_z.demo.dto.WheelCurrentSettingsTitleDtos;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record WheelCurrentSettingsTitlePatchDto(
        @NotNull(message = "titleId is required") Long titleId,
        @NotNull(message = "multiplier is required")
        @Min(value = 1, message = "multiplier must be between 1 and 5")
        @Max(value = 5, message = "multiplier must be between 1 and 5")
        Integer multiplier
) {}
