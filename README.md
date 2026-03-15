# Music Platform

Музыкальная платформа для потокового воспроизведения и управления
пользовательскими музыкальными коллекциями.

## Архитектура

- **pm-auth-service** — сервис аутентификации (Spring Boot, OAuth2, JWT)
- **pm-catalog-service** — сервис каталога (Spring Boot, PostgreSQL, MinIO)
- **pm-frontend** — клиентское приложение (React, TypeScript)

## Запуск

```bash
docker compose up -d --build