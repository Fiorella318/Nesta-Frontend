/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        'nesta-rose': '#BC857D',
        'mamanest-bg': '#f1e8e3',
        'mamanest-purple': '#af9caf',
        'mamanest-deep': '#876f8f',
        'intelligent-primary': '#9b5de5',
      },
    },
  },
  plugins: [],
}