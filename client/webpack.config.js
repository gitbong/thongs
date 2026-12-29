const fs = require("fs");
const path = require("path");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const CssMinimizerPlugin = require("css-minimizer-webpack-plugin");

const outputDirectory = "../server/dist/www";
const indexHtml = path.join(__dirname, "index.html");

// Emits index.html as-is (it already references index.bundle.js and main.css).
// Replaces html-webpack-plugin, whose pretty-error > renderkid dependency chain
// pulls in vulnerable css-what@6 / domutils@2.
class EmitIndexHtmlPlugin {
  apply(compiler) {
    const { Compilation, sources } = compiler.webpack;
    compiler.hooks.thisCompilation.tap("EmitIndexHtmlPlugin", (compilation) => {
      compilation.fileDependencies.add(indexHtml);
      compilation.hooks.processAssets.tap(
        { name: "EmitIndexHtmlPlugin", stage: Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL },
        () => {
          compilation.emitAsset("index.html", new sources.RawSource(fs.readFileSync(indexHtml)));
        },
      );
    });
  }
}

module.exports = {
  entry: "./index.tsx",
  output: {
    path: path.join(__dirname, outputDirectory),
    filename: "index.bundle.js",
  },
  mode: process.env.NODE_ENV || "development",
  resolve: {
    extensions: [".tsx", ".ts", ".js"],
  },
  devServer: {
    open: true,
    proxy: [
      {
        context: ["/"],
        target: "http://127.0.0.1:3000",
      },
    ],
  },
  module: {
    rules: [
      {
        test: /\.(js|jsx)$/,
        exclude: /node_modules/,
        use: ["babel-loader"],
      },
      {
        test: /\.(ts|tsx)$/,
        exclude: /node_modules/,
        use: ["ts-loader"],
      },
      {
        test: /\.css$/,
        use: [MiniCssExtractPlugin.loader, "css-loader", "postcss-loader"],
      },
      {
        test: /\.(jpg|jpeg|png|gif|mp3|svg)$/,
        use: ["file-loader"],
      },
    ],
  },
  plugins: [
    new EmitIndexHtmlPlugin(),
    new MiniCssExtractPlugin(),
  ],
  optimization: {
    minimizer: ["...", new CssMinimizerPlugin()],
  },
};
