create table scoresubmissions
(
    id                int auto_increment
        primary key,
    comment           text                                null,
    assignment_id     int                                 null,
    student_id        int                                 null,
    scorer_id         int                                 null,
    score_type        enum ('自评', '互评', '教师评')     not null,
    score             decimal(5, 2)                       not null,
    created_at        timestamp default CURRENT_TIMESTAMP null,
    updated_at        timestamp default CURRENT_TIMESTAMP null on update CURRENT_TIMESTAMP,
    criteria_feedback json                                null,
    constraint scoresubmissions_ibfk_1
        foreign key (assignment_id) references assignments (id),
    constraint scoresubmissions_ibfk_2
        foreign key (student_id) references users (id),
    constraint scoresubmissions_ibfk_3
        foreign key (scorer_id) references users (id)
);

create index assignment_id
    on scoresubmissions (assignment_id);

create index scorer_id
    on scoresubmissions (scorer_id);

create index user_id
    on scoresubmissions (student_id);

