Manual college image files are no longer required.

Campus Compass now resolves images dynamically from Wikimedia Commons/Wikipedia using each college's `image_query`, then caches the verified URL in SQLite:

- `colleges.image_query`
- `colleges.image_url`
- `colleges.image_updated_at`

This folder is kept only for optional custom overrides later.
