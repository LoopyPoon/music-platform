package com.pm.catalogservice.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "albums")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Album {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String title;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "artist_id", nullable = false)
    private Artist artist;
    
    @Column(name = "cover_url")
    private String coverUrl;
    
    @Column(name = "release_date")
    private LocalDate releaseDate;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "album_type")
    @Builder.Default
    private AlbumType albumType = AlbumType.ALBUM;
    
    @OneToMany(mappedBy = "album", cascade = CascadeType.ALL)
    @OrderBy("trackNumber ASC")
    @Builder.Default
    private List<Track> tracks = new ArrayList<>();
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
    
    public enum AlbumType {
        ALBUM, SINGLE, EP, COMPILATION
    }
}
