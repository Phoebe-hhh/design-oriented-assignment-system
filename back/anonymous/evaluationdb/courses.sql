create table courses
(
    id          int auto_increment
        primary key,
    name        varchar(255)                        not null,
    description text                                null,
    teacher_id  int                                 null,
    created_at  timestamp default CURRENT_TIMESTAMP null,
    info        json                                null,
    constraint courses_ibfk_1
        foreign key (teacher_id) references users (id)
);

create index teacher_id
    on courses (teacher_id);

