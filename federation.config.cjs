const { withNativeFederation } = require('@softarc/native-federation/build');

module.exports = withNativeFederation({
  name: 'mfe-directorio',

  exposes: {
    './Component': './src/components/bootstrap.tsx',
  },

  shared: {},
});
