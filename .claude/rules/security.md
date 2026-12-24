# Security

- Every admin page and every admin server action calls `requireAdmin()`. The proxy is a convenience redirect, not the check.
- Row level security is the last line of defence; do not use the service role key in the app.
- No Supabase means a setup screen, never an open admin.
- Form handlers validate again on the server and never report success unless the email service accepted the message.
