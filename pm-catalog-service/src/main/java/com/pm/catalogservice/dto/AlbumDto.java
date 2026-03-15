package com.pm.catalogservice.dto;

import lombok.*;
import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AlbumDto {
    private Long id;
    private String title;
    private ArtistShortDto artist;
    private String coverUrl;
    private LocalDate releaseDate;
    private String albumType;
    private List<TrackDto> tracks;
    private Integer tracksCount;
    private Integer totalDurationMs;
}
