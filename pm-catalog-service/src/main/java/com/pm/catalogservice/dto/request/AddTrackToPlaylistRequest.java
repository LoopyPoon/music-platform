package com.pm.catalogservice.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AddTrackToPlaylistRequest {
    
    @NotNull(message = "Track ID is required")
    private Long trackId;
    
    private Integer position; // null = add to end
}
