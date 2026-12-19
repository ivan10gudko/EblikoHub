package project_z.demo.services.impl.WheelServicesImpl;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import lombok.RequiredArgsConstructor;
import project_z.demo.Mappers.Mapper;
import project_z.demo.common.Exceptions.ResourceNotFoundException;
import project_z.demo.common.Exceptions.WheelPresetExceptions.InvalidWheelMultiplierException;
import project_z.demo.dto.WheelPresetTitleDtos.WheelPresetTitleCreateDto;
import project_z.demo.dto.WheelPresetTitleDtos.WheelPresetTitleDetailsDto;
import project_z.demo.dto.WheelPresetTitleDtos.WheelPresetTitlePatchDto;
import project_z.demo.entity.wheelEntitys.WheelPresetTitleEntity;
import project_z.demo.entity.wheelEntitys.WheelPresetTitleId;
import project_z.demo.repositories.TitleRepository;
import project_z.demo.repositories.wheelRepositories.WheelPresetRepository;
import project_z.demo.repositories.wheelRepositories.WheelPresetTitleRepository;
import project_z.demo.services.WheelServices.WheelPresetTitleService;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class WheelPresetTitleServiceImpl implements WheelPresetTitleService {

    private final WheelPresetTitleRepository repository;
    private final WheelPresetRepository presetRepository;
    private final TitleRepository titleRepository;
    private final Mapper<WheelPresetTitleEntity, WheelPresetTitleDetailsDto> detailsMapper;

    @Override
    @Transactional
    public void addTitlesToPreset(UUID presetId, List<WheelPresetTitleCreateDto> dtos) {
        var preset = presetRepository.getReferenceById(presetId);

        List<WheelPresetTitleEntity> entities = dtos.stream().map(dto -> {
            var title = titleRepository.getReferenceById(dto.titleId());
            return WheelPresetTitleEntity.builder()
                    .presetId(preset)
                    .titleId(title)
                    .multiplier(dto.multiplier() != null ? dto.multiplier() : 1)
                    .build();
        }).toList();

        repository.saveAll(entities);
    }

    @Override
    @Transactional
    public void removeTitlesFromPreset(UUID presetId, List<Long> titleIds) {
        List<WheelPresetTitleId> ids = titleIds.stream()
                .map(titleId -> new WheelPresetTitleId(presetId, titleId))
                .toList();

        repository.deleteAllById(ids);
    }

    @Override
    @Transactional
    public void updateMultipliers(UUID presetId, List<WheelPresetTitlePatchDto> dtos) {
        if (dtos == null || dtos.isEmpty()) {
            return;
        }
        if (!presetRepository.existsById(presetId)) {
            throw new ResourceNotFoundException("Preset not found");
        }

        List<WheelPresetTitleEntity> entities = new ArrayList<>();
        for (WheelPresetTitlePatchDto dto : dtos) {
            if (dto.multiplier() == null || dto.multiplier() < 1 || dto.multiplier() > 5) {
                throw new InvalidWheelMultiplierException("multiplier must be between 1 and 5");
            }
            WheelPresetTitleId id = new WheelPresetTitleId(presetId, dto.titleId());
            WheelPresetTitleEntity entity = repository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Title " + dto.titleId() + " is not in the preset"));
            entity.setMultiplier(dto.multiplier());
            entities.add(entity);
        }
        repository.saveAll(entities);
    }

}
