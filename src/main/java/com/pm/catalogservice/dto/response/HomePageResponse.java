package com.pm.catalogservice.dto.response;

import com.pm.catalogservice.dto.*;
import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HomePageResponse {
    private List<PlaylistShortDto> recentPlaylists;
    private List<AlbumShortDto> newReleases;
    private List<TrackDto> topTracks;
    private List<ArtistShortDto> popularArtists;
    private List<GenreDto> genres;
}
