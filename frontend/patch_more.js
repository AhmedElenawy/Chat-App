const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  try {
    const list = fs.readdirSync(dir);
    list.forEach(file => {
      file = path.join(dir, file);
      const stat = fs.statSync(file);
      if (stat && stat.isDirectory()) {
        results = results.concat(walk(file));
      } else if (file.endsWith('.js') || file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.cjs') || file.endsWith('.mjs')) {
        results.push(file);
      }
    });
  } catch (e) {}
  return results;
}

const dirsToPatch = [
  path.join(__dirname, 'node_modules/@tanstack/query-core'),
  path.join(__dirname, 'node_modules/@react-navigation'),
  path.join(__dirname, 'node_modules/react-native-safe-area-context')
];

let patchedCount = 0;

dirsToPatch.forEach(basePath => {
  const allFiles = walk(basePath);
  allFiles.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let original = content;
    
    // Replace references like this.#propertyName
    content = content.replace(/this\.#([a-zA-Z0-9_]+)/g, 'this._$1');
    
    // Replace class declarations like `  #propertyName;` or `  #propertyName = `
    content = content.replace(/^(\s*)#([a-zA-Z0-9_]+)(\s*[=;:])/gm, '$1_$2$3');
    
    // Replace method definitions like `  #methodName() {`
    content = content.replace(/^(\s*)#([a-zA-Z0-9_]+)\s*\(/gm, '$1_$2(');
    
    // React Navigation has managedComponent / componentOptions
    if (content !== original) {
      fs.writeFileSync(file, content, 'utf8');
      patchedCount++;
      console.log(`Patched: ${file.replace(basePath, '')}`);
    }
  });
});

console.log(`Total files patched: ${patchedCount}`);
