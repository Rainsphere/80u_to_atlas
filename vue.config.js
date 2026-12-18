const { defineConfig } = require("@vue/cli-service");
const MonacoWebpackPlugin = require("monaco-editor-webpack-plugin");

module.exports = defineConfig({
  // Transpiling Monaco through Babel is slow and unnecessary.
  transpileDependencies: false,
  publicPath: process.env.NODE_ENV === "production" ? "/80u_to_atlas/" : "/",
  configureWebpack: {
    plugins: [
      new MonacoWebpackPlugin({
        languages: ["json"],
        features: [
          "bracketMatching",
          "clipboard",
          "find",
          "folding",
          "format",
          "hover",
          "wordHighlighter",
        ],
      }),
    ],
  },
});
