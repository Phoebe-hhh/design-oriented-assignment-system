create table criteriagroup
(
    id           int auto_increment
        primary key,
    title        varchar(255) not null,
    description  text         null,
    criteria_ids json         not null,
    teacher_id   int          null,
    constraint fk_teacher_id_group
        foreign key (teacher_id) references users (id)
);

