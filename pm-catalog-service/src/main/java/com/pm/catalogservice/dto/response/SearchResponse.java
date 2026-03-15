package com.pm.catalogservice.dto.response;

import com.pm.catalogservice.dto.*;
import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SearchResponse {
    private List<TrackDto> tracks;
    private List<AlbumShortDto> albums;
    private List<ArtistShortDto> artists;
    private List<PlaylistShortDto> playlists;
}
