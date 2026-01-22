create table evaluationcriteria
(
    id          int auto_increment
        primary key,
    name        varchar(255) not null,
    description text         null,
    teacher_id  int          null,
    constraint fk_teacher_id_criteria
        foreign key (teacher_id) references users (id)
);

