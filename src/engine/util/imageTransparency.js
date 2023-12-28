const fs = require('fs');
const pngjs = require('pngjs');

fs.readdirSync('./resources/images2/')
	.filter(fileName => fileName.endsWith('.png'))
	.map(fileName => fileName.slice(0, -4))
	.forEach(fileName => {
		let file = fs.readFileSync(`./resources/images2/${fileName}.png`);
		let png = pngjs.PNG.sync.read(file);
		let data = [...png.data];
		png.data = [...new Array(data.length / 4)]
			.map(() => data.splice(0, 4))
			.map(pixel =>
				[9, 29, 20, 255].every((v, i) => v === pixel[i]) ?
					[0, 0, 0, 0] : pixel)
			.flat();
		let outBuffer = pngjs.PNG.sync.write(png);
		fs.writeFileSync(`./resources/images2/transparent/${fileName}.png`, outBuffer);
		console.log(`Done ${fileName}`);
	});
