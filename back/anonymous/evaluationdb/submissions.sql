create table submissions
(
    id              int auto_increment
        primary key,
    assignment_id   int                                 null,
    student_id      int                                 null,
    submission_date timestamp default CURRENT_TIMESTAMP null,
    content         text                                null,
    attachments     json                                null,
    constraint submissions_ibfk_1
        foreign key (assignment_id) references assignments (id),
    constraint submissions_ibfk_2
        foreign key (student_id) references users (id)
);

create index assignment_id
    on submissions (assignment_id);

create index student_id
    on submissions (student_id);

