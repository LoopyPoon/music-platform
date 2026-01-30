package com.pm.catalogservice.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PlaylistShortDto {
    private Long id;
    private String title;
    private String description;
    private String coverUrl;
    private String ownerId;
    private Integer tracksCount;
}
