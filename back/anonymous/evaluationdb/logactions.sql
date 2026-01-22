create table logactions
(
    id            int auto_increment
        primary key,
    user_id       int                                                                              not null,
    assignment_id int                                                                              not null,
    action_type   enum ('view_assignment', 'edit_log', 'submit_assignment', 'submit_log', 'other') not null,
    timestamp     timestamp default CURRENT_TIMESTAMP                                              null,
    details       text                                                                             null,
    constraint logactions_ibfk_1
        foreign key (user_id) references users (id),
    constraint logactions_ibfk_2
        foreign key (assignment_id) references assignments (id)
);

create index assignment_id
    on logactions (assignment_id);

create index user_id
    on logactions (user_id);

