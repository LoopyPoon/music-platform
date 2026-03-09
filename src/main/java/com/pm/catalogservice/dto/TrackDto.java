package com.pm.catalogservice.dto;

import lombok.*;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TrackDto {
    private Long id;
    private String title;
    private ArtistShortDto artist;
    private List<ArtistShortDto> featuredArtists;
    private AlbumShortDto album;
    private Integer trackNumber;
    private Integer durationMs;
    private String audioUrl;
    private String coverUrl;
    private Boolean isExplicit;
    private Long playCount;
}
