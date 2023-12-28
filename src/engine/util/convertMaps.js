const fs = require('fs');
const pngjs = require('pngjs');

fs.readdirSync('./resources/maps/')
	.filter(fileName => fileName.endsWith('.png'))
	.map(fileName => fileName.slice(0, -4))
	.forEach(fileName => {
		let file = fs.readFileSync(`./resources/maps/${fileName}.png`);
		let png = pngjs.PNG.sync.read(file);
		let data = [...png.data];
		let mapped = [...new Array(data.length / 4)]
			.map(() => data.splice(0, 4))
			.map(chunk => chunk.slice(0, 3))
			.map(chunk => chunk.reduce((sum, component, i) => sum + (component << 8 * (2 - i)), 0));
		let pixels = [...new Array(png.height)].map(() => mapped.splice(0, png.width));
		let out = pixels.join('\n');
		fs.writeFileSync(`./resources/maps/${fileName}.csv`, out);
		console.log(`Done ${fileName}`);
	});
