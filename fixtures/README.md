# Mock WeBeep

A small server that answers like WeBeep, with invented courses. Use it instead of the real site in development, tests and
CI. It needs only Node.

```sh
mise run mock                                  # any free port, printed at startup
mise run mock --port 8080                      # a fixed port
mise run mock --port 8080 --host 0.0.0.0       # reachable from a phone: use this computer's address
```

It answers the calls described in [WeBeep API](../docs/architecture/webeep-api.md), whose facts come from reading the
existing apps: it has not been compared with the real site.

| Request | Answer |
| --- | --- |
| `GET /admin/tool/mobile/launch.php` | The `moodlemobile://token=` redirect, straight away and without a login page |
| `POST /webservice/rest/server.php` | `core_webservice_get_site_info`, `core_enrol_get_users_courses`, `core_course_get_contents` |
| `GET /webservice/pluginfile.php/…` | A file, when the token is in the address |

The token is always `mock-token`. The courses are in [data.mjs](data.mjs): a normal one with nested folders, and an empty
one.

In JavaScript tests, call `startMockServer()` from [server.mjs](server.mjs). It returns the `address` and a `stop`
function.

## Still missing

Tracked in [#5](https://github.com/PoliNetworkOrg/webeep-sync/issues/5):

- Odd file names (accents, `..`, names Windows reserves) and files without a size
- A generated course with 2,000 items, and a 500 MB file
- An expired token, server errors, slow answers and connections that drop halfway
