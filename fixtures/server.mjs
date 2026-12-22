// A small imitation of WeBeep, so that nobody needs a PoliMi account to work on the apps.
// Usage: node fixtures/server.mjs [--port 8080] [--host 0.0.0.0]
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { COURSES, PRIVATE_TOKEN, TOKEN, USER } from "./data.mjs";

const FILES = "/webservice/pluginfile.php/";
const TYPES = { pdf: "application/pdf", txt: "text/plain" };

const FUNCTIONS = {
  core_webservice_get_site_info: (_params, site) => ({
    sitename: "Mock WeBeep",
    username: USER.username,
    firstname: USER.firstname,
    lastname: USER.lastname,
    fullname: `${USER.firstname} ${USER.lastname}`,
    lang: "it",
    userid: USER.id,
    siteurl: site,
    functions: Object.keys(FUNCTIONS).map((name) => ({ name, version: "0" })),
  }),

  core_enrol_get_users_courses: (params) =>
    Number(params.get("userid")) === USER.id
      ? COURSES.map(({ id, shortname, fullname }) => ({ id, shortname, fullname, displayname: fullname, visible: 1 }))
      : [],

  core_course_get_contents: (params, site) => {
    const course = COURSES.find(({ id }) => id === Number(params.get("courseid")));
    if (!course) return failure("invalidrecord", "Can't find data record in database table course.");
    return course.sections.map((section, index) => ({
      id: section.id,
      name: section.name,
      section: index,
      visible: 1,
      uservisible: true,
      summary: "",
      modules: section.modules.map((module) => ({
        id: module.id,
        name: module.name,
        modname: module.type,
        url: `${site}/mod/${module.type}/view.php?id=${module.id}`,
        visible: 1,
        uservisible: true,
        // No contenthash: we have not checked yet whether WeBeep sends it.
        contents: module.files.map((file) => ({
          type: "file",
          filename: file.name,
          filepath: file.path,
          filesize: Buffer.byteLength(file.body),
          fileurl: `${site}${filePath(module, file)}?forcedownload=1`,
          timecreated: file.modified,
          timemodified: file.modified,
          mimetype: contentType(file),
        })),
      })),
    }));
  },
};

/** Moodle reports failures as JSON with status 200. */
const failure = (errorcode, message) => ({ exception: "moodle_exception", errorcode, message });
const invalidToken = () => failure("invalidtoken", "Invalid token - token not found");

const contentType = (file) => TYPES[file.name.split(".").pop()] ?? "application/octet-stream";

const filePath = (module, file) =>
  `${FILES}${module.id}/mod_${module.type}/content/0${file.path}${file.name}`.split("/").map(encodeURIComponent).join("/");

const filesByPath = new Map(
  COURSES.flatMap(({ sections }) => sections)
    .flatMap(({ modules }) => modules)
    .flatMap((module) => module.files.map((file) => [filePath(module, file), file])),
);

function sendJson(response, body) {
  response.writeHead(200, { "content-type": "application/json; charset=utf-8" }).end(JSON.stringify(body));
}

function sendText(response, status, text) {
  response.writeHead(status, { "content-type": "text/plain; charset=utf-8" }).end(text);
}

async function readForm(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return new URLSearchParams(Buffer.concat(chunks).toString("utf8"));
}

/** Answers the sign-in page as if the student had already signed in. */
function signIn(response, params, site) {
  const passport = params.get("passport");
  if (params.get("service") !== "moodle_mobile_app" || !passport) {
    return sendText(response, 400, "service=moodle_mobile_app and passport are required");
  }
  const signature = createHash("md5").update(`${site}${passport}`).digest("hex");
  const token = Buffer.from([signature, TOKEN, PRIVATE_TOKEN].join(":::")).toString("base64");
  response.writeHead(302, { location: `moodlemobile://token=${token}` }).end();
}

async function callFunction(request, response, site) {
  const params = await readForm(request);
  if (params.get("moodlewsrestformat") !== "json") {
    return sendText(response, 400, "moodlewsrestformat=json is missing: WeBeep would answer in XML");
  }
  if (params.get("wstoken") !== TOKEN) return sendJson(response, invalidToken());
  const name = params.get("wsfunction") ?? "";
  if (!Object.hasOwn(FUNCTIONS, name)) {
    return sendJson(response, failure("accessexception", `The mock server does not have the function "${name}"`));
  }
  sendJson(response, FUNCTIONS[name](params, site));
}

function sendFile(response, url) {
  if (url.searchParams.get("token") !== TOKEN) return sendJson(response, invalidToken());
  const file = filesByPath.get(url.pathname);
  if (!file) return sendText(response, 404, "No such file");
  const body = Buffer.from(file.body);
  response
    .writeHead(200, {
      "content-type": contentType(file),
      "content-length": body.length,
      "last-modified": new Date(file.modified * 1000).toUTCString(),
    })
    .end(body);
}

async function handle(request, response) {
  // Addresses in the answers use the host the client called, so they also work from a phone.
  const site = `http://${request.headers.host}`;
  const url = new URL(request.url, site);
  const route = `${request.method} ${url.pathname}`;
  if (route === "GET /admin/tool/mobile/launch.php") return signIn(response, url.searchParams, site);
  if (route === "POST /webservice/rest/server.php") return callFunction(request, response, site);
  if (request.method === "GET" && url.pathname.startsWith(FILES)) return sendFile(response, url);
  sendText(response, 404, "The mock server does not have this page");
}

/** Starts the server and resolves to its address. Port 0 picks a free one. */
export async function startMockServer({ port = 0, host = "127.0.0.1" } = {}) {
  const server = createServer((request, response) => {
    handle(request, response).catch((error) => {
      console.error(error);
      if (response.headersSent) response.destroy();
      else sendText(response, 500, "The mock server failed: see its output");
    });
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, resolve);
  });
  const address = `http://${host}:${server.address().port}`;
  const stop = () =>
    new Promise((resolve) => {
      server.close(resolve);
      server.closeAllConnections();
    });
  return { address, stop };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { values } = parseArgs({ options: { port: { type: "string" }, host: { type: "string" } } });
  const { address } = await startMockServer({ port: Number(values.port ?? 0), host: values.host });
  console.log(`Mock WeBeep: ${address}`);
}
