const fs = require('fs');
const path = require('path');

const filesToPatch = [
  'Libraries/Debugging/DebuggingOverlayRegistry.js',
  'Libraries/vendor/emitter/EventEmitter.js',
  'Libraries/Animated/nodes/AnimatedStyle.js',
  'Libraries/Animated/nodes/AnimatedTransform.js',
  'Libraries/Animated/nodes/AnimatedObject.js',
  'src/private/webapis/dom/oldstylecollections/HTMLCollection.js',
  'src/private/webapis/dom/oldstylecollections/NodeList.js',
  'src/private/webapis/performance/EventTiming.js'
];

const basePath = path.join(__dirname, 'node_modules/react-native');

filesToPatch.forEach(file => {
  const fullPath = path.join(basePath, file);
  if (!fs.existsSync(fullPath)) {
    console.log(`Skipping missing file: ${file}`);
    return;
  }
  
  let content = fs.readFileSync(fullPath, 'utf8');
  
  // Replace all `#propertyName` with `_propertyName`
  content = content.replace(/#length/g, '_length');
  content = content.replace(/#registry/g, '_registry');
  content = content.replace(/#nodes/g, '_nodes');
  content = content.replace(/#style/g, '_style');
  content = content.replace(/#nodeKeys/g, '_nodeKeys');
  content = content.replace(/#reactDevToolsAgent/g, '_reactDevToolsAgent');
  content = content.replace(/#processingStart/g, '_processingStart');
  content = content.replace(/#processingEnd/g, '_processingEnd');
  content = content.replace(/#interactionId/g, '_interactionId');
  
  // Specific replacements for DebuggingOverlayRegistry
  content = content.replace(/#onReactDevToolsAgentAttached/g, '_onReactDevToolsAgentAttached');
  content = content.replace(/#onDrawTraceUpdates/g, '_onDrawTraceUpdates');
  content = content.replace(/#onHighlightElements/g, '_onHighlightElements');
  content = content.replace(/#onClearElementsHighlights/g, '_onClearElementsHighlights');
  content = content.replace(/#getPublicInstanceFromInstance/g, '_getPublicInstanceFromInstance');
  content = content.replace(/#drawTraceUpdatesModern/g, '_drawTraceUpdatesModern');
  content = content.replace(/#drawTraceUpdatesLegacy/g, '_drawTraceUpdatesLegacy');
  content = content.replace(/#findLowestParentFromRegistryForInstanceLegacy/g, '_findLowestParentFromRegistryForInstanceLegacy');
  content = content.replace(/#findLowestParentFromRegistryForInstance/g, '_findLowestParentFromRegistryForInstance');
  content = content.replace(/#onHighlightElementsModern/g, '_onHighlightElementsModern');
  content = content.replace(/#onHighlightElementsLegacy/g, '_onHighlightElementsLegacy');
  
  fs.writeFileSync(fullPath, content, 'utf8');
  console.log(`Patched: ${file}`);
});
