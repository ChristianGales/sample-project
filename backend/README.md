# UEP Research Index Mock Backend

Local backend for the frontend UI. It uses seeded in-memory data and no external dependencies.

## Run

```bash
npm run dev
```

The API starts at:

```txt
http://localhost:4000
```

## Demo Accounts

```txt
student@example.com / password
employee@example.com / password
admin@example.com / password
reviewer@example.com / password
```

Reviewer username login also accepts:

```txt
reviewer / password
```

## Notes

Data resets whenever the server restarts. This is intended for frontend UI development, not production.
