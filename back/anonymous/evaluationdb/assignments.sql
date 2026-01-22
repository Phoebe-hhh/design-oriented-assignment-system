create table assignments
(
    id                 int auto_increment
        primary key,
    title              varchar(255)                        not null,
    criteriagroup_id   int                                 null,
    content            text                                null,
    start_date         date                                null,
    due_date           date                                null,
    created_at         timestamp default CURRENT_TIMESTAMP null,
    course_id          int                                 null,
    grading_methods    json                                null,
    grading_percentage json                                null,
    attachments        json                                null,
    constraint fk_course_id
        foreign key (course_id) references courses (id),
    constraint fk_criteriagroup_id
        foreign key (criteriagroup_id) references criteriagroup (id)
);

