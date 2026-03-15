package com.pm.catalogservice.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GenreDto {
    private Long id;
    private String name;
    private String slug;
    private String coverUrl;
    private String color;
}
