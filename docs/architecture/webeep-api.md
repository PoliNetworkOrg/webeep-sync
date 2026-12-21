---
title: WeBeep API
status: draft
date: 2026-12-22
summary: How the apps sign in to WeBeep, which web service functions they use, and what is known about files and errors.
---

# WeBeep API

WeBeep is a Moodle site with the mobile web service enabled. All facts here come from reading the existing apps, not
from calling WeBeep. Points marked **unverified** need a check with a real account.

## Sign-in

1. Create a random `passport` and open this in a web view:
   `https://webeep.polimi.it/admin/tool/mobile/launch.php?service=moodle_mobile_app&passport=<passport>`
2. The student signs in with PoliMi. The app never sees the password.
3. If the login ends on `/my/` instead, load the `launch.php` address again.
4. WeBeep redirects to `moodlemobile://token=<base64>`. Catch it and decode it.
5. The content is `<signature>:::<token>` or `<signature>:::<token>:::<private token>`.
6. Check that `signature` equals `md5(<site address> + <passport>)`. Reject it otherwise.

Reference:
[token.rs](https://github.com/KeyElleLF/webeep-sync-v2/blob/main/src-tauri/src/auth/token.rs) and
[window.rs](https://github.com/KeyElleLF/webeep-sync-v2/blob/main/src-tauri/src/auth/window.rs) in `webeep-sync-v2`.

**Staying signed in:** `beep-ios` renews the token without a new login. It sends the private token to
`tool_mobile_get_autologin_key`, opens the returned address in a hidden web view, and repeats the steps above.

### Rules for the token

- Store it, and the private token, only in the system keychain or keystore. On iOS and macOS, extensions need a shared keychain group.
- File addresses need the token as a parameter. Add it when the request is made, never store or log the result.

## Calls

`POST https://webeep.polimi.it/webservice/rest/server.php` with `wstoken`, `wsfunction` and
`moodlewsrestformat=json`. Arrays are sent as `name[0]=a&name[1]=b`.

| Function | For | Used by |
| --- | --- | --- |
| `core_webservice_get_site_info` | The user's ID, checking the token | v1, v2, rs, Beepbar, beep-ios |
| `core_enrol_get_users_courses` | The course list | Every app that uses the API |
| `core_course_get_contents` | Sections, modules and files of one course | Every app that uses the API |
| `mod_assign_get_assignments` | Assignments and their attachments | v2 |
| `core_calendar_get_action_events_by_timesort` | Deadlines | v2 |
| `mod_forum_get_forums_by_courses`, `mod_forum_get_forum_discussions` | Announcements | v2, beep-ios |
| `message_popup_get_popup_notifications` | Notifications | v1, rs, beep-ios |
| `tool_mobile_get_autologin_key` | Renewing the session | beep-ios |

Moodle also has `core_course_check_updates` and `core_course_get_updates_since`, which could avoid reloading unchanged
courses. No existing app uses them. **Unverified:** whether WeBeep enables them for the mobile service.

## Files

`core_course_get_contents` lists files with a name, path, size, address and modification time.

- `contenthash`: Beepbar reads it when present and falls back to modification time and size. **Unverified:** whether
  WeBeep sends it.
- Not everything is a plain file: pages, labels, links, folders and assignment attachments need their own handling. v2
  covers the most cases.
- Files linked from a page or a link module have no known size or date.
- Names depend on the language of the request. v2 always asks in Italian so that folders do not change name.

## Errors

- Failures arrive as JSON with an `errorcode`, so check the body and not only the HTTP status.
- `invalidtoken` means the student has to sign in again. Other errors must not sign them out.
- v2 raised the request timeout from 10 to 60 seconds, because 10 was too short under load.

## Being a good guest

WeBeep belongs to the university. Limit parallel requests, spread automatic syncs over time, back off on errors, and
identify the app in the `User-Agent` without personal data.
