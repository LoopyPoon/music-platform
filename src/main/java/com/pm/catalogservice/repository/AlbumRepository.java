package com.pm.catalogservice.repository;

import com.pm.catalogservice.entity.Album;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface AlbumRepository extends JpaRepository<Album, Long> {

    @EntityGraph(attributePaths = {"artist", "tracks"})
    @Query("SELECT a FROM Album a ORDER BY a.createdAt DESC LIMIT 10")
    List<Album> findNewReleasesWithArtistAndTracks();

    @EntityGraph(attributePaths = {"artist", "tracks"})
    @Query("SELECT a FROM Album a WHERE a.id = :id")
    Optional<Album> findByIdWithDetails(@Param("id") Long id);

    List<Album> findByArtistIdOrderByReleaseDateDesc(Long artistId);

    @Query("SELECT a FROM Album a WHERE LOWER(a.title) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Album> search(@Param("query") String query, Pageable pageable);
}