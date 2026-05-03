/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: '#050a0f',
        'deep-navy': '#0a192f',
        'holographic-cyan': '#00f3ff',
        'holographic-amber': '#ffb800',
        'holographic-magenta': '#ff00ff',
      },
    },
  },
  plugins: [],
}
