package com.pm.catalogservice.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ArtistShortDto {
    private Long id;
    private String name;
    private String imageUrl;
}
