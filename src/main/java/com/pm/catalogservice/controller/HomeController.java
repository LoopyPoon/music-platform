package com.pm.catalogservice.controller;

import com.pm.catalogservice.dto.response.HomePageResponse;
import com.pm.catalogservice.service.HomeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/home")
@RequiredArgsConstructor
public class HomeController {
    
    private final HomeService homeService;
    
    @GetMapping
    public ResponseEntity<HomePageResponse> getHomePage(
            @AuthenticationPrincipal Jwt jwt) {
        String userId = jwt != null ? jwt.getSubject() : "anonymous";
        return ResponseEntity.ok(homeService.getHomePage(userId));
    }
}
