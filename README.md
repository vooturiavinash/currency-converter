# 💱 Currency Converter

A modern, responsive currency converter web app built with **vanilla HTML, CSS, and JavaScript**. It fetches **live exchange rates**, supports **all world currencies**, and shows a **country flag** for each one.

🔗 **Live demo:** _enable GitHub Pages (Settings → Pages → deploy from `main`) to get a public link._

---

## ✨ Features

- **All world currencies** (161 codes, from AED to ZWL) in sorted dropdowns
- **Live exchange rates** via a free, keyless API — with an automatic fallback source
- **Country flags** that update automatically when you change a currency
- **Swap button** to instantly exchange the From/To currencies and flags
- **Input validation** — rejects empty, zero, or negative amounts
- **Loading spinner** while rates are fetched
- **Friendly error messages** if a request fails
- **Responsive design** for mobile, tablet, and desktop with smooth hover animations

---

## 📂 Project structure

```
currency-converter/
├── index.html   # Markup and layout
├── style.css    # Modern card UI, animations, responsive styles
└── script.js    # Currency list, flag logic, API calls, conversion
```

---

## 🚀 Getting started

No build step or dependencies — just open the file:

1. Clone the repo:
   ```bash
   git clone https://github.com/vooturiavinash/currency-converter.git
   ```
2. Open `index.html` in any browser.

That's it. The app works immediately as long as you have an internet connection (needed for live rates and flag images).

---

## 🔧 How it works

| Part | Detail |
|------|--------|
| **Exchange rates** | [open.er-api.com](https://open.er-api.com) (primary) with a [jsDelivr currency API](https://github.com/fawazahmed0/exchange-api) fallback |
| **Flags** | [flagsapi.com](https://flagsapi.com) — `https://flagsapi.com/{COUNTRY}/flat/64.png` |
| **Requests** | Native `fetch()` API, no libraries |

**Output format:**

```
USD 100 = INR 8350.00
```

---

## 🛠️ Tech stack

- HTML5
- CSS3 (custom properties, flexbox, animations)
- Vanilla JavaScript (ES6+, `async/await`, Fetch API)

---

## 📜 License

Free to use for learning and personal projects.
