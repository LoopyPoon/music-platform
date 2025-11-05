package com.pm.pmcatalogservice.web;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class GenreController {

    @GetMapping("/api/genres")
    public List<String> getGenres() {
        return List.of("Rock", "Pop", "Jazz");
    }
}