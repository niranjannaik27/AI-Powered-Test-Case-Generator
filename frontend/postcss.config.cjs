@"
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  }
};
"@ | Set-Content -Path .\postcss.config.cjs -Encoding utf8
Get-Content .\postcss.config.cjs -TotalCount 40
