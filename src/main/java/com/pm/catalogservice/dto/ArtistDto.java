package com.pm.catalogservice.dto;

import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ArtistDto {
    private Long id;
    private String name;
    private String bio;
    private String imageUrl;
    private Long monthlyListeners;
    private Boolean isVerified;
    private List<GenreDto> genres;
}
