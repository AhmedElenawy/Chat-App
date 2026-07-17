const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else if (file.endsWith('.js')) {
      results.push(file);
    }
  });
  return results;
}

const basePath = path.join(__dirname, 'node_modules/react-native');
const allFiles = walk(basePath);
let patchedCount = 0;

allFiles.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;
  
  // Replace references like this.#propertyName
  content = content.replace(/this\.#([a-zA-Z0-9_]+)/g, 'this._$1');
  
  // Replace class declarations like `  #propertyName;` or `  #propertyName = `
  content = content.replace(/^(\s*)#([a-zA-Z0-9_]+)(\s*[=;:])/gm, '$1_$2$3');
  
  // Replace method definitions like `  #methodName() {`
  content = content.replace(/^(\s*)#([a-zA-Z0-9_]+)\s*\(/gm, '$1_$2(');
  
  // Specific case: DebuggingOverlayRegistry.js has lines like
  // agent.addListener('drawTraceUpdates', this.#onDrawTraceUpdates);
  // (already handled by this.# regex)
  
  if (content !== original) {
    fs.writeFileSync(file, content, 'utf8');
    patchedCount++;
    console.log(`Patched: ${file.replace(basePath, '')}`);
  }
});
console.log(`Total files patched: ${patchedCount}`);
