setup
{
  do $$
  begin
    execute format('create table if not exists realtime.%I partition of realtime.messages for values from (%L) to (%L)',
      'messages_' || to_char(current_date,'YYYY_MM_DD'), current_date, current_date + 1);
  end;
  $$;
  insert into auth.users(id) values ('a82b297e-ec91-41ba-9173-29b50bb45f9d');
  insert into auth.sessions(id,user_id) values
    ('7da1b545-6747-434e-9d94-6419f0a28480','a82b297e-ec91-41ba-9173-29b50bb45f9d'),
    ('9bcb179e-a1f7-4b28-8a40-78851697a1ef','a82b297e-ec91-41ba-9173-29b50bb45f9d');
}

teardown
{
  do $$
  begin
    assert paws.is_session_revoked('a82b297e-ec91-41ba-9173-29b50bb45f9d', '7da1b545-6747-434e-9d94-6419f0a28480'), 'Session was not revoked';
    assert not exists (select from paws.chat_messages where user_id='a82b297e-ec91-41ba-9173-29b50bb45f9d'),
      'Chat persisted after deletion';
    assert not exists (select from realtime.messages where topic='paws:chat:lock-test'
      and payload->>'userId'='a82b297e-ec91-41ba-9173-29b50bb45f9d'), 'Broadcast persisted after deletion';
  end;
  $$;
  delete from auth.users where id='a82b297e-ec91-41ba-9173-29b50bb45f9d';
  delete from paws.revoked_sessions where fingerprint in
    (sha256(uuid_send('7da1b545-6747-434e-9d94-6419f0a28480')),sha256(uuid_send('9bcb179e-a1f7-4b28-8a40-78851697a1ef')));
}

session writer
setup { set role paws_app; }
step writer_begin { begin; }
step writer_lock { select paws.lock_account('a82b297e-ec91-41ba-9173-29b50bb45f9d'); }
step send_chat
{
  do $$
  begin
    if not paws.is_session_revoked('a82b297e-ec91-41ba-9173-29b50bb45f9d', '7da1b545-6747-434e-9d94-6419f0a28480') then
      insert into paws.chat_messages(user_id,room_id) values ('a82b297e-ec91-41ba-9173-29b50bb45f9d','lock-test');
      perform paws.broadcast_chat('lock-test',
        jsonb_build_object('userId','a82b297e-ec91-41ba-9173-29b50bb45f9d','text','fixture'));
    end if;
  end;
  $$;
}
step writer_commit { commit; }

session deletion
setup { set role paws_app; }
step delete_begin { begin; }
step delete_account { select paws.delete_account_content('a82b297e-ec91-41ba-9173-29b50bb45f9d'); }
step delete_commit { commit; }

session auth
step end_writer_session { delete from auth.sessions where id='7da1b545-6747-434e-9d94-6419f0a28480'; }

permutation writer_begin writer_lock delete_begin delete_account send_chat writer_commit delete_commit
permutation delete_begin delete_account writer_begin writer_lock delete_commit send_chat writer_commit
permutation writer_begin end_writer_session delete_begin delete_account writer_lock delete_commit send_chat writer_commit
