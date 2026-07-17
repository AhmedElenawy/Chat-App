const upstreamTransformer = require('expo/node_modules/@expo/metro-config/build/babel-transformer.js');
const babel = require('@babel/core');

module.exports.transform = async (args) => {
  const result = await upstreamTransformer.transform(args);
  
  if (result && result.code && result.code.includes('#')) {
    // Check if it really has a private property (this.# or #prop)
    if (/this\.#|#[a-zA-Z0-9_]+\s*[;=]/.test(result.code)) {
      const transformed = babel.transformSync(result.code, {
        filename: args.filename,
        presets: [],
        plugins: [
          ['@babel/plugin-transform-private-methods', { loose: true }],
          ['@babel/plugin-transform-class-properties', { loose: true }],
          ['@babel/plugin-transform-private-property-in-object', { loose: true }]
        ],
        babelrc: false,
        configFile: false,
      });
      if (transformed && transformed.code) {
        result.code = transformed.code;
      }
    }
  }
  
  return result;
};
