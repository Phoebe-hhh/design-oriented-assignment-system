create table notifications
(
    id         int auto_increment
        primary key,
    user_id    int                                 null,
    message    text                                null,
    created_at timestamp default CURRENT_TIMESTAMP null,
    constraint notifications_ibfk_1
        foreign key (user_id) references users (id)
);

create index user_id
    on notifications (user_id);

