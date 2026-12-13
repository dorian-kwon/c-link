// Run node _routes.cjs after changing index.html or adding products.
const fs = require('node:fs');
const vm = require('node:vm');
const products = vm.runInNewContext(fs.readFileSync('products.js','utf8') + ';products');
const html = fs.readFileSync('index.html','utf8');
const seen = new Set();
for (const {number,url} of products) {
  if (!Number.isInteger(number) || number < 1 || number > 9999 || seen.has(number)
      || new URL(url).origin !== 'https://link.coupang.com') throw Error('Invalid product ' + number);
  seen.add(number);
  const folder = 'product/' + String(number).padStart(4,'0');
  fs.mkdirSync(folder,{recursive:true});
  fs.writeFileSync(folder + '/index.html', html);
}
