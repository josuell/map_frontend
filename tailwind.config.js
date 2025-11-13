/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        borderBox : "var(--color-borderbox)",
        backgroundBox : "var(--color-backgroudbox)",
        inputCheckbox : "var(--color-inputcheckbox)",
      }
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: ["light"], // 👈 forces light theme
  },
}
