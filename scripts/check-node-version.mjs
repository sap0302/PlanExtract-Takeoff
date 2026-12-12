// Used by install.sh: exits with code 1 when Node.js is outside the supported 18-22 range.
const major = Number.parseInt(process.versions.node.split(".")[0], 10);

if (major < 18 || major > 22) {
  console.log(`WARNING: Node.js ${process.version} detected. This app supports Node.js 18 to 22.`);
  process.exit(1);
}
