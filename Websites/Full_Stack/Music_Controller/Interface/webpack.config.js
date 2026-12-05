const path = require('path');

module.exports = {
  entry: './src/index.js',
  output: {
    path: path.resolve(__dirname, 'static/frontend'),
    filename: 'main.js',
  },
  mode: 'development',
  watch: true,
  module: {
    rules: [
      {
        test: /\.(js|jsx)$/,       // for .js/.jsx files
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
        },
        type: 'javascript/auto',   // fix for 'sourceType: module' error
      },
    ],
  },
  resolve: {
    extensions: ['.js', '.jsx'],
  },
  devtool: 'source-map',
};
