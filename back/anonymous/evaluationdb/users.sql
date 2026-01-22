create table users
(
    id         int auto_increment
        primary key,
    username   varchar(255)                        not null,
    password   varchar(255)                        not null,
    role       enum ('student', 'teacher')         not null,
    class_id   int                                 null,
    created_at timestamp default CURRENT_TIMESTAMP null
);

