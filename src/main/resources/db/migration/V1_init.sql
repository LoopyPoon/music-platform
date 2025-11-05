-- пример таблицы жанров
create table if not exists genres (
    id bigserial primary key,
    name varchar(100) not null unique
);