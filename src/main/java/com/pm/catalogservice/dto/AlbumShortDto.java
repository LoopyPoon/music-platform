package com.pm.catalogservice.dto;

import lombok.*;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AlbumShortDto {
    private Long id;
    private String title;
    private ArtistShortDto artist;
    private String coverUrl;
    private LocalDate releaseDate;
    private String albumType;
}