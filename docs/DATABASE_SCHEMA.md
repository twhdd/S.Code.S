# Database schema

PostgreSQL. This is a design, not a migration. IDs are UUIDs and timestamps are `timestamptz` unless noted.

## Content is files, not rows

Courses, lessons, checks, paths, projects and achievements live in the repository as versioned files and are validated in CI. The database stores only what learners produce and refers to content by a stable **slug**. This keeps content reviewable in Git and avoids an admin interface in version 1. The server rejects slugs that are not in the content index.

## Entities

```mermaid
erDiagram
  users ||--|| profiles : has
  users ||--o{ sessions : opens
  users ||--o{ oauth_accounts : links
  users ||--o{ password_resets : requests
  users ||--o{ submissions : makes
  users ||--o{ lesson_progress : tracks
  users ||--o{ xp_events : earns
  users ||--o{ user_achievements : unlocks
  users ||--o{ path_enrollments : joins
  users ||--o{ projects : owns
  projects ||--o{ project_files : contains
  projects ||--o{ project_submissions : submits
  users ||--o{ certificates : receives
  users ||--o{ tutor_messages : writes
```

## Tables

### Accounts
- **users**: `id`, `email` (unique, case-insensitive), `password_hash` (null for OAuth-only), `email_verified_at`, `created_at`
- **profiles**: `user_id` PK/FK, `handle` (unique), `display_name`, `bio`, `goal`, `experience`, `weekly_target_days` (1 to 7), `time_zone`, `is_public` (default false), `onboarded_at`
- **sessions**: `id`, `user_id`, `token_hash` (unique), `expires_at`, `created_at`
- **oauth_accounts**: `provider`, `provider_user_id`, `user_id`; PK (`provider`, `provider_user_id`)
- **password_resets**: `id`, `user_id`, `token_hash` (unique), `expires_at`, `used_at`

### Learning
- **submissions**: `id`, `user_id`, `lesson_slug`, `content_version`, `files` jsonb, `passed`, `results` jsonb, `source` (`web` or `guest_import`), `created_at`; index (`user_id`, `lesson_slug`, `created_at`)
- **lesson_progress**: PK (`user_id`, `lesson_slug`), `status` (`started`, `completed`), `draft` jsonb, `completed_at`, `updated_at`
- **path_enrollments**: PK (`user_id`, `path_slug`), `created_at`

### Rewards
- **xp_events**: `id`, `user_id`, `kind`, `ref_slug`, `amount` (> 0), `created_at`; **unique (`user_id`, `kind`, `ref_slug`)**
- **user_achievements**: PK (`user_id`, `achievement_slug`), `unlocked_at`

The unique key on `xp_events` makes awards idempotent: resubmitting a lesson cannot earn XP twice, even under concurrent requests. Total XP, level and streak are derived, never stored as editable numbers.

### Projects and certificates
- **projects**: `id`, `user_id`, `brief_slug` (null for free builds), `title`, `is_published` (default false), `created_at`, `updated_at`
- **project_files**: PK (`project_id`, `path`), `content` (size-limited)
- **project_submissions**: `id`, `project_id`, `files` jsonb snapshot, `passed`, `results` jsonb, `self_review` jsonb, `created_at`
- **certificates**: `id`, `user_id`, `course_slug`, `verify_code` (unique, random), `name_on_certificate`, `issued_at`, `revoked_at`; unique (`user_id`, `course_slug`)

### Tutor
- **tutor_messages**: `id`, `user_id`, `lesson_slug`, `role`, `content`, `created_at`; deletable by the learner

## Rules

- **Level**: level *n* begins at `25 * n * (n - 1)` total XP, so levels 1, 2, 3 and 4 begin at 0, 50, 150 and 300.
- **Streak**: consecutive local dates, in the profile's time zone, with at least one passing submission. Today not yet having one does not break it.
- **Certificate**: every required lesson completed and the final project passed.
- **Deletion**: removing a user cascades to all their rows. A deleted learner's certificate page then reports "not found".

These rules are our own; the reference's equivalents are unknown (see the report, section 8).
