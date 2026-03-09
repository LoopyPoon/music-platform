package com.pm.catalogservice.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "tracks")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Track {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String title;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "artist_id", nullable = false)
    private Artist artist;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "album_id")
    private Album album;

    @ManyToMany
    @JoinTable(
            name = "track_featured_artists",
            joinColumns = @JoinColumn(name = "track_id"),
            inverseJoinColumns = @JoinColumn(name = "artist_id")
    )
    @Builder.Default
    private Set<Artist> featuredArtists = new HashSet<>();
    
    @Column(name = "track_number")
    private Integer trackNumber;
    
    @Column(name = "duration_ms", nullable = false)
    private Integer durationMs;
    
    @Column(name = "audio_url")
    private String audioUrl;
    
    @Column(name = "cover_url")
    private String coverUrl;
    
    @Column(name = "is_explicit")
    @Builder.Default
    private Boolean isExplicit = false;
    
    @Column(name = "play_count")
    @Builder.Default
    private Long playCount = 0L;
    
    @ManyToMany
    @JoinTable(
        name = "track_genres",
        joinColumns = @JoinColumn(name = "track_id"),
        inverseJoinColumns = @JoinColumn(name = "genre_id")
    )
    @Builder.Default
    private Set<Genre> genres = new HashSet<>();
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
    
    // Helper method to get cover - use album cover if track doesn't have one
    public String getEffectiveCoverUrl() {
        if (coverUrl != null) return coverUrl;
        if (album != null && album.getCoverUrl() != null) return album.getCoverUrl();
        return null;
    }
}
