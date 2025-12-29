@"
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
"@ | Set-Content -Path .\tailwind.config.cjs -Encoding utf8
Get-Content .\tailwind.config.cjs -TotalCount 40
