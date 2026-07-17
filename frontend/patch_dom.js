const fs = require('fs');

const polyfill = `
let isDOMExceptionMissing = true;
try {
  isDOMExceptionMissing = typeof globalThis.DOMException === 'undefined';
} catch (e) {
  isDOMExceptionMissing = true;
}

if (isDOMExceptionMissing) {
  function DOMException(message, name) {
    var err = new Error(message);
    err.name = name !== undefined ? name : 'Error';
    err.code = 0;
    return err;
  }
  DOMException.prototype = Object.create(Error.prototype);
  try { globalThis.DOMException = DOMException; } catch(e) {}
  try { global.DOMException = DOMException; } catch(e) {}
}
`;

function patchFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Remove old polyfill if it exists
  const oldPolyfillRegex = /\/\/ Polyfill DOMException.*?(?:\n[ \t]*\n|$)/s;
  if (content.includes('Polyfill DOMException')) {
    content = content.replace(oldPolyfillRegex, '');
  }
  
  // Also remove the old try/catch if I wrote one before
  const oldPolyfillRegex2 = /let isDOMExceptionMissing = true;.*?global\.DOMException = DOMException; } catch\(e\) {}\n}\n/s;
  if (content.includes('isDOMExceptionMissing')) {
    content = content.replace(oldPolyfillRegex2, '');
  }

  content = polyfill + "\n" + content;
  fs.writeFileSync(filePath, content);
  console.log('Patched ' + filePath);
}

patchFile('node_modules/react-native/Libraries/Core/InitializeCore.js');
patchFile('node_modules/expo-router/entry.js');
