package project_z.demo.services.impl.WheelServicesImpl;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import project_z.demo.common.Exceptions.ResourceNotFoundException;
import project_z.demo.common.Exceptions.WheelPresetExceptions.InvalidWheelMultiplierException;
import project_z.demo.dto.WheelCurrentSettingsTitleDtos.WheelCurrentSettingsTitleCreateDto;
import project_z.demo.dto.WheelCurrentSettingsTitleDtos.WheelCurrentSettingsTitlePatchDto;
import project_z.demo.entity.wheelEntitys.WheelCurrentTitleEntity;
import project_z.demo.entity.wheelEntitys.WheelCurrentTitleId;
import project_z.demo.repositories.TitleRepository;
import project_z.demo.repositories.wheelRepositories.WheelCurrentSettingsRepository;
import project_z.demo.repositories.wheelRepositories.WheelCurrentTitleRepository;
import project_z.demo.services.WheelServices.WheelCurrentSettingsTitleService;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class WheelCurrentSettingsTitleServiceImpl
    implements WheelCurrentSettingsTitleService
{

    private final WheelCurrentTitleRepository repository;
    private final WheelCurrentSettingsRepository settingsRepository;
    private final TitleRepository titleRepository;

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    @Transactional
    public void addTitlesToWheel(
        UUID userId,
        List<WheelCurrentSettingsTitleCreateDto> dtos
    ) {
        var settings = settingsRepository.findById(userId).orElseThrow();

        dtos.stream()
            .filter(dto -> {
                var existing = entityManager.find(
                    WheelCurrentTitleEntity.class,
                    new WheelCurrentTitleId(userId, dto.titleId())
                );
                if (existing != null) {
                    existing.setMultiplier(
                        dto.multiplier() != null ? dto.multiplier() : 1
                    );
                    return false;
                }
                return true;
            })
            .map(dto ->
                WheelCurrentTitleEntity.builder()
                    .wheelSettings(settings)
                    .title(
                        titleRepository.findById(dto.titleId()).orElseThrow()
                    )
                    .multiplier(dto.multiplier() != null ? dto.multiplier() : 1)
                    .build()
            )
            .forEach(entityManager::persist);
    }

    @Override
    @Transactional
    public void removeTitlesFromWheel(UUID userId, List<Long> titleIds) {
        List<WheelCurrentTitleId> ids = titleIds
            .stream()
            .map(titleId -> new WheelCurrentTitleId(userId, titleId))
            .toList();

        repository.deleteAllById(ids);
    }

    @Override
    @Transactional
    public void updateMultipliers(
        UUID userId,
        List<WheelCurrentSettingsTitlePatchDto> dtos
    ) {
        if (dtos == null || dtos.isEmpty()) {
            return;
        }
        if (!settingsRepository.existsById(userId)) {
            throw new ResourceNotFoundException(
                "Settings not found for user: " + userId
            );
        }

        List<WheelCurrentTitleEntity> entities = new ArrayList<>();
        for (WheelCurrentSettingsTitlePatchDto dto : dtos) {
            assertMultiplier(dto.multiplier());
            WheelCurrentTitleId id = new WheelCurrentTitleId(
                userId,
                dto.titleId()
            );
            WheelCurrentTitleEntity entity = repository
                .findById(id)
                .orElseThrow(() ->
                    new ResourceNotFoundException(
                        "Title " + dto.titleId() + " is not on the wheel"
                    )
                );
            entity.setMultiplier(dto.multiplier());
            entities.add(entity);
        }
        repository.saveAll(entities);
    }

    private void assertMultiplier(Integer multiplier) {
        if (multiplier == null || multiplier < 1 || multiplier > 5) {
            throw new InvalidWheelMultiplierException(
                "multiplier must be between 1 and 5"
            );
        }
    }
}
