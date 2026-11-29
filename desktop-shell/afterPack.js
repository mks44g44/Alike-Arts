'use strict';
/* set the icon and file details on the Windows program without needing Wine */
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
/* Linux: start through a small script. Installed from the .deb the program uses Chromium's sandbox helper;
   the AppImage and .tar.gz cannot set it up, so there the program starts without it instead of failing to open. */
function linuxLauncher(ctx) {
  const name = ctx.packager.executableName, bin = path.join(ctx.appOutDir, name);
  fs.renameSync(bin, bin + '.bin');
  fs.writeFileSync(bin, `#!/bin/sh
HERE="$(dirname "$(readlink -f "$0")")"
SB="$HERE/chrome-sandbox"
if [ -u "$SB" ] && [ "$(stat -c %u "$SB" 2>/dev/null)" = "0" ]; then exec "$HERE/${name}.bin" "$@"; fi
exec "$HERE/${name}.bin" --no-sandbox "$@"
`, { mode: 0o755 });
  console.log('  • Linux launcher written');
}
/* Mac: sign the app ad hoc so Apple Silicon Macs will open it (an Apple Developer ID is needed to remove the
   "unidentified developer" question; see the Read me) */
function macSign(ctx) {
  const appPath = path.join(ctx.appOutDir, ctx.packager.appInfo.productFilename + '.app'), tool = process.env.RCODESIGN || path.join(__dirname, 'tools', 'rcodesign');
  execFileSync(tool, ['sign', appPath], { stdio: 'inherit' });
  console.log('  • signed ad hoc:', path.basename(appPath));
}
exports.default = async function (ctx) {
  if (ctx.electronPlatformName === 'linux') return linuxLauncher(ctx);
  if (ctx.electronPlatformName === 'darwin') return macSign(ctx);
  if (ctx.electronPlatformName !== 'win32') return;
  const RE = await require('resedit/cjs').load(), exePath = path.join(ctx.appOutDir, ctx.packager.appInfo.productFilename + '.exe'), v = ctx.packager.appInfo.version.split('.').map(n => parseInt(n) || 0);
  const exe = RE.NtExecutable.from(fs.readFileSync(exePath), { ignoreCert: true }), res = RE.NtExecutableResource.from(exe);
  const ico = RE.Data.IconFile.from(fs.readFileSync(path.join(__dirname, 'build', 'icon.ico'))), groups = RE.Resource.IconGroupEntry.fromEntries(res.entries);
  const id = groups.length ? groups[0].id : 1, lang = groups.length ? groups[0].lang : 1033;
  RE.Resource.IconGroupEntry.replaceIconsForResource(res.entries, id, lang, ico.icons.map(i => i.data));
  const vi = RE.Resource.VersionInfo.fromEntries(res.entries)[0], L = vi.getAllLanguagesForStringValues()[0] || { lang: 1033, codepage: 1200 };
  vi.setStringValues(L, { ProductName: 'Alike Arts', FileDescription: 'Alike Arts', CompanyName: 'Alike', LegalCopyright: 'Copyright (c) 2026 Alike', OriginalFilename: 'Alike Arts.exe', InternalName: 'Alike Arts' });
  vi.setFileVersion(v[0], v[1], v[2], 0, L.lang); vi.setProductVersion(v[0], v[1], v[2], 0, L.lang); vi.outputToResourceEntries(res.entries);
  res.outputResource(exe); fs.writeFileSync(exePath, Buffer.from(exe.generate())); console.log('  • icon and details written to', path.basename(exePath));
};
