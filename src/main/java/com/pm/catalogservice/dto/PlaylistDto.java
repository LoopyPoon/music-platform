package com.pm.catalogservice.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PlaylistDto {
    private Long id;
    private String title;
    private String description;
    private String coverUrl;
    private String ownerId;
    private Boolean isPublic;
    private Integer tracksCount;
    private Integer totalDurationMs;
    private List<PlaylistTrackDto> tracks;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
