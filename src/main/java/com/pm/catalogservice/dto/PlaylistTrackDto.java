package com.pm.catalogservice.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PlaylistTrackDto {
    private Long id;
    private TrackDto track;
    private Integer position;
    private LocalDateTime addedAt;
    private String addedBy;
}
