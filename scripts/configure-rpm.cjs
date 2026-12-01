const fs = require("node:fs");
const path = require("node:path");
const { createRequire } = require("node:module");

const [upstream, release] = process.argv.slice(2);
const desktop = path.resolve(upstream, "packages/desktop");
const requireDesktop = createRequire(path.join(desktop, "package.json"));
const yaml = requireDesktop("js-yaml");
const configPath = path.join(desktop, "electron-builder.yml");
const config = yaml.load(fs.readFileSync(configPath, "utf8"));
const build = path.join(desktop, "build", "community-rpm");
const launcher = "/usr/bin/Paseo";
const target = "/opt/Paseo/Paseo";

function afterAlternatives(template, marker) {
  const content = fs.readFileSync(template, "utf8");
  const start = content.indexOf(marker);
  if (start < 0 || !content.slice(0, start).includes("update-alternatives")) {
    throw new Error(`Unexpected launcher setup in ${template}`);
  }
  return content.slice(start);
}

const install = afterAlternatives(
  path.resolve(desktop, config.rpm.afterInstall),
  "# Package installation runs as root",
);
const remove = afterAlternatives(
  path.resolve(
    desktop,
    config.rpm.afterRemove ??
      requireDesktop.resolve("app-builder-lib/templates/linux/after-remove.tpl"),
  ),
  "APPARMOR_PROFILE_DEST=",
);

fs.mkdirSync(build, { recursive: true });
const link = path.join(build, "Paseo");
fs.rmSync(link, { force: true });
fs.symlinkSync(target, link);

const afterInstall = path.join(build, "after-install.tpl");
const afterRemove = path.join(build, "after-remove.tpl");
const posttrans = path.join(build, "posttrans.sh");
fs.writeFileSync(afterInstall, "#!/bin/bash\n");
fs.writeFileSync(afterRemove, `#!/bin/bash\n[ "$1" -eq 0 ] || exit 0\n\n${remove}\n`);

// Older RPMs can delete the link and AppArmor profile in their %postun.
// Restore the payload link and run the remaining setup after their cleanup.
const renderedInstall = install
  .replaceAll("${sanitizedProductName}", "Paseo")
  .replaceAll("${executable}", "Paseo");
fs.writeFileSync(
  posttrans,
  `#!/bin/bash
if [ ! -e '${launcher}' ] && [ ! -L '${launcher}' ]; then
  ln -s '${target}' '${launcher}' || exit 1
fi

${renderedInstall}
`,
);

config.rpm.afterInstall = afterInstall;
config.rpm.afterRemove = afterRemove;
config.rpm.fpm = [
  ...(config.rpm.fpm ?? []),
  "--iteration", release,
  "--rpm-posttrans", posttrans,
  `${link}=${launcher}`,
];
fs.writeFileSync(configPath, yaml.dump(config));
