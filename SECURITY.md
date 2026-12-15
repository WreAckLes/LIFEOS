# Security policy

## Scope and current limitations

This repository is an incomplete browser prototype. The default-branch entry point is missing, and no working server-side authentication, API, database, or authorization policy is verified. Do not use it to store real personal information or credentials, and do not deploy it as a production service without a security review.

The localStorage helper is not a secure persistence or authorization boundary. The declared Supabase dependency and example environment variable names do not constitute an integrated or secured backend.

## Reporting a concern

Please do not publish secrets or exploitable details in a public issue. Use GitHub's private vulnerability reporting feature for this repository if it is enabled. If it is unavailable, contact the repository owner privately through a verified GitHub channel and include a concise description, affected files/versions, and safe reproduction details. Do not include real user data or credentials.

There is no service-level response-time commitment for this prototype.
