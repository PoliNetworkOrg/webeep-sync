import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { after, before, test } from "node:test";
import { startMockServer } from "./server.mjs";

let server;
before(async () => {
  server = await startMockServer();
});
after(() => server.stop());

async function signIn() {
  const query = new URLSearchParams({ service: "moodle_mobile_app", passport: "abc" });
  const response = await fetch(`${server.address}/admin/tool/mobile/launch.php?${query}`, { redirect: "manual" });
  assert.equal(response.status, 302);
  const encoded = response.headers.get("location").replace("moodlemobile://token=", "");
  return Buffer.from(encoded, "base64").toString("utf8").split(":::");
}

async function call(wsfunction, params = {}, wstoken = "mock-token") {
  const body = new URLSearchParams({ wstoken, wsfunction, moodlewsrestformat: "json", ...params });
  const response = await fetch(`${server.address}/webservice/rest/server.php`, { method: "POST", body });
  assert.equal(response.status, 200);
  return response.json();
}

test("goes from sign-in to every downloaded file", async () => {
  const [signature, token, privateToken] = await signIn();
  assert.equal(signature, createHash("md5").update(`${server.address}abc`).digest("hex"));
  assert.ok(privateToken);

  const { userid, siteurl } = await call("core_webservice_get_site_info", {}, token);
  assert.equal(siteurl, server.address);
  const courses = await call("core_enrol_get_users_courses", { userid }, token);
  const files = [];
  for (const { id } of courses) {
    const sections = await call("core_course_get_contents", { courseid: id }, token);
    files.push(...sections.flatMap(({ modules }) => modules).flatMap(({ contents }) => contents));
  }
  assert.ok(files.some(({ filepath }) => filepath !== "/"));

  for (const file of files) {
    const response = await fetch(`${file.fileurl}&token=${token}`);
    assert.equal(response.status, 200, file.filename);
    assert.equal(response.headers.get("content-type"), file.mimetype);
    assert.equal((await response.arrayBuffer()).byteLength, file.filesize);
  }
});

test("reports failures with status 200 and an errorcode, like Moodle", async () => {
  assert.equal((await call("core_webservice_get_site_info", {}, "wrong")).errorcode, "invalidtoken");
  assert.equal((await call("mod_forum_add_discussion")).errorcode, "accessexception");
  assert.equal((await call("toString")).errorcode, "accessexception");
  assert.equal((await call("core_course_get_contents", { courseid: 999 })).errorcode, "invalidrecord");
});

test("does not serve files without a token", async () => {
  const [section] = await call("core_course_get_contents", { courseid: 101 });
  const response = await fetch(section.modules[0].contents[0].fileurl);
  assert.equal((await response.json()).errorcode, "invalidtoken");
});

test("refuses a call that forgets to ask for JSON", async () => {
  const response = await fetch(`${server.address}/webservice/rest/server.php`, { method: "POST" });
  assert.equal(response.status, 400);
});
