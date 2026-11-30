# Laundromat tests

Run this command from the repository root with a disposable loopback PostgreSQL database that has the `laundro_cafe.theme_schedules` table and at least one enabled schedule. Use a database role that can read the table and acquire an `ACCESS EXCLUSIVE` lock on it. The table owner can do both.

```sh
LAUNDROMAT_TEST_DATABASE_URL='postgresql://fixture@127.0.0.1:54322/fixture' npm test -w @portfolio/laundromat
```

The workspace suite skips the locked-theme test when `LAUNDROMAT_TEST_DATABASE_URL` is unset.
