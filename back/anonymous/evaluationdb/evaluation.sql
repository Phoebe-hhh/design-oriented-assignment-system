create table evaluation
(
    id            int auto_increment
        primary key,
    assignment_id int                                                     null,
    user_id       int                                                     null,
    course_id     int                                                     null,
    self_score    decimal(5, 2)                                           null,
    peer_score    decimal(5, 2)                                           null,
    teacher_score decimal(5, 2)                                           null,
    total_score   decimal(5, 2)                                           null,
    status        enum ('pending', 'completed') default 'pending'         null,
    created_at    timestamp                     default CURRENT_TIMESTAMP null,
    updated_at    timestamp                     default CURRENT_TIMESTAMP null on update CURRENT_TIMESTAMP,
    constraint evaluation_course_fk
        foreign key (course_id) references courses (id),
    constraint evaluation_ibfk_1
        foreign key (assignment_id) references assignments (id),
    constraint evaluation_ibfk_2
        foreign key (user_id) references users (id)
);

create index assignment_id
    on evaluation (assignment_id);

create index course_id
    on evaluation (course_id);

create index user_id
    on evaluation (user_id);

