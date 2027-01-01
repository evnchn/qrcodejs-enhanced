// node test.js     : lengths 1-300, then every 25th, at every level, plus emoji, for both builds
// node test.js all : every length. No dependencies.
const assert = require("assert"), fs = require("fs"), vm = require("vm"), path = require("path");

function load(file) {
	const el = () => ({ style: {}, classList: { add() {}, remove() {} }, appendChild() {}, childNodes: [{ style: {} }] });
	const ctx = { navigator: { userAgent: "node" }, document: { documentElement: { tagName: "HTML" }, createElement: el, getElementsByTagName: () => [el()] } };
	vm.runInNewContext(fs.readFileSync(path.join(__dirname, file), "utf8"), ctx);
	return (text, level) => new ctx.QRCode(el(), { text, correctLevel: ctx.QRCode.CorrectLevel[level] })._oQRCode;
}

for (const file of ["qrcode2.js", "qrcode2.min.js"]) {
	const make = load(file);
	// Longest text the QR standard allows per level (version 40, byte mode)
	for (const [level, max] of Object.entries({ L: 2953, M: 2331, Q: 1663, H: 1273 })) {
		const step = process.argv[2] === "all" ? 1 : 25;
		for (let n = 1; n <= max; n += n < 300 ? 1 : step) make("x".repeat(n), level);
		make("x".repeat(max), level);
		assert.throws(() => make("x".repeat(max + 1), level));
	}
	for (const text of ["香港", "https://example.com/香港?q=1", "party 🎉", "請搭𨋢", "a\u0080\u0800b", "🎉".repeat(80)]) {
		const bytes = Buffer.from(make(text, "H").dataList[0].parsedData);
		assert.strictEqual(bytes.toString("utf8"), "\ufeff" + text);
		assert.deepStrictEqual(bytes, Buffer.from("\ufeff" + text));
	}
	console.log(file, "ok");
}
