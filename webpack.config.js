/* global __dirname */
const path = require('path');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const TerserPlugin = require('terser-webpack-plugin');

module.exports = (env, argv) => {
  const isDevelopment = argv.mode === 'development';
  const outputPath = path.resolve(__dirname, isDevelopment ? '_site/assets/scripts/dist' : 'assets/scripts/dist');

  return {
    entry: {
      vendor: path.resolve(__dirname, 'assets/scripts/src/vendor.js'),
      // Shares vendor's modules (e.g. lodash) instead of bundling its own
      // copies; vendor.js must be loaded on the page before bundle.js.
      bundle: {
        import: path.resolve(__dirname, 'assets/scripts/src/index.js'),
        dependOn: 'vendor'
      },
    },
    output: {
      path: outputPath,
      filename: '[name].js',
      assetModuleFilename: 'assets/[hash][ext][query]',
      clean: true
    },
    module: {
      rules: [
        {
          test: /\.js$/,
          exclude: /node_modules/,
          use: {
            loader: 'babel-loader'
          }
        },
        {
          test: /\.css$/,
          use: [MiniCssExtractPlugin.loader, 'css-loader']
        },
        {
          test: /\.s[ac]ss$/i,
          use: [
            MiniCssExtractPlugin.loader,
            'css-loader',
            {
              loader: 'sass-loader',
              options: {
                sassOptions: {
                  quietDeps: true,
                  silenceDeprecations: ['import', 'global-builtin', 'color-functions']
                }
              }
            }
          ]
        },
        {
          test: /\.(woff|woff2|ttf|eot|svg|png|gif)(\?v=\d+\.\d+\.\d+)?$/,
          type: 'asset/resource'
        }
      ]
    },
    plugins: [
      new MiniCssExtractPlugin({
        filename: 'vendor.css'
      })
    ],
    optimization: {
      minimize: !isDevelopment,
      minimizer: [
        new TerserPlugin({
          extractComments: false,
          terserOptions: {
            format: {
              comments: false
            }
          }
        })
      ]
    },
    // Webpack's default budget is 244 KiB. These leave some headroom over the
    // current sizes so the warnings flag real growth rather than firing on
    // every build. Revisit them if a deliberate addition pushes past them.
    performance: {
      maxAssetSize: 768 * 1024,
      maxEntrypointSize: 1024 * 1024
    },
    externals: {},
    devServer: {
      static: {
        directory: path.resolve(__dirname, '_site')
      },
      port: 8080,
      open: true,
      hot: true
    },
    devtool: isDevelopment ? 'eval-source-map' : false
  };
};
