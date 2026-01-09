/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'aws-orange': '#FF9900',
        'aws-blue': '#232F3E',
        'lambda-purple': '#9D5AAE',
        'ec2-orange': '#F58536',
      },
    },
  },
  plugins: [],
}