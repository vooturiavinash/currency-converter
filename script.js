/* =====================================================================
   Currency Converter — vanilla JavaScript
   - Populates currency dropdowns with all world currencies
   - Updates country flags via flagsapi.com
   - Fetches live exchange rates (keyless API + fallback)
   - Handles swap, validation, loading state, and errors
   ===================================================================== */

/* ---------------------------------------------------------------------
   Every currency the exchange-rate API supports, mapped to the ISO
   country code used by flagsapi.com for the flag image.
   --------------------------------------------------------------------- */
const currencyToCountry = {
    AED: "AE", AFN: "AF", ALL: "AL", AMD: "AM", ANG: "CW", AOA: "AO",
    ARS: "AR", AUD: "AU", AWG: "AW", AZN: "AZ", BAM: "BA", BBD: "BB",
    BDT: "BD", BGN: "BG", BHD: "BH", BIF: "BI", BMD: "BM", BND: "BN",
    BOB: "BO", BRL: "BR", BSD: "BS", BTN: "BT", BWP: "BW", BYN: "BY",
    BZD: "BZ", CAD: "CA", CDF: "CD", CHF: "CH", CLP: "CL", CNY: "CN",
    COP: "CO", CRC: "CR", CUP: "CU", CVE: "CV", CZK: "CZ", DJF: "DJ",
    DKK: "DK", DOP: "DO", DZD: "DZ", EGP: "EG", ERN: "ER", ETB: "ET",
    EUR: "EU", FJD: "FJ", FKP: "FK", FOK: "FO", GBP: "GB", GEL: "GE",
    GGP: "GG", GHS: "GH", GIP: "GI", GMD: "GM", GNF: "GN", GTQ: "GT",
    GYD: "GY", HKD: "HK", HNL: "HN", HRK: "HR", HTG: "HT", HUF: "HU",
    IDR: "ID", ILS: "IL", IMP: "IM", INR: "IN", IQD: "IQ", IRR: "IR",
    ISK: "IS", JEP: "JE", JMD: "JM", JOD: "JO", JPY: "JP", KES: "KE",
    KGS: "KG", KHR: "KH", KID: "KI", KMF: "KM", KRW: "KR", KWD: "KW",
    KYD: "KY", KZT: "KZ", LAK: "LA", LBP: "LB", LKR: "LK", LRD: "LR",
    LSL: "LS", LYD: "LY", MAD: "MA", MDL: "MD", MGA: "MG", MKD: "MK",
    MMK: "MM", MNT: "MN", MOP: "MO", MRU: "MR", MUR: "MU", MVR: "MV",
    MWK: "MW", MXN: "MX", MYR: "MY", MZN: "MZ", NAD: "NA", NGN: "NG",
    NIO: "NI", NOK: "NO", NPR: "NP", NZD: "NZ", OMR: "OM", PAB: "PA",
    PEN: "PE", PGK: "PG", PHP: "PH", PKR: "PK", PLN: "PL", PYG: "PY",
    QAR: "QA", RON: "RO", RSD: "RS", RUB: "RU", RWF: "RW", SAR: "SA",
    SBD: "SB", SCR: "SC", SDG: "SD", SEK: "SE", SGD: "SG", SHP: "SH",
    SLE: "SL", SOS: "SO", SRD: "SR", SSP: "SS", STN: "ST", SYP: "SY",
    SZL: "SZ", THB: "TH", TJS: "TJ", TMT: "TM", TND: "TN", TOP: "TO",
    TRY: "TR", TTD: "TT", TVD: "TV", TWD: "TW", TZS: "TZ", UAH: "UA",
    UGX: "UG", USD: "US", UYU: "UY", UZS: "UZ", VES: "VE", VND: "VN",
    VUV: "VU", WST: "WS", XAF: "CM", XCD: "AG", XOF: "SN", XPF: "PF",
    YER: "YE", ZAR: "ZA", ZMW: "ZM", ZWL: "ZW"
};

// API endpoints. Primary is keyless; fallback is used if primary fails.
// Both return rates relative to the "from" currency.
const PRIMARY_API = (from) => `https://open.er-api.com/v6/latest/${from}`;
const FALLBACK_API = (from) =>
    `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${from.toLowerCase()}.json`;

// Shown when flagsapi.com has no flag for a currency (e.g. multi-country units).
const FLAG_PLACEHOLDER =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="48">' +
        '<rect width="64" height="48" rx="4" fill="#dfe3ea"/>' +
        '<text x="32" y="31" font-size="22" text-anchor="middle" fill="#8a94a6">?</text></svg>'
    );

/* ----- Cache DOM elements ----- */
const form          = document.getElementById("converter-form");
const amountInput   = document.getElementById("amount");
const fromSelect    = document.getElementById("from-currency");
const toSelect      = document.getElementById("to-currency");
const fromFlag      = document.getElementById("from-flag");
const toFlag        = document.getElementById("to-flag");
const swapBtn       = document.getElementById("swap-btn");
const convertBtn    = document.getElementById("convert-btn");
const resultMsg     = document.getElementById("result");

/* ---------------------------------------------------------------------
   Initialization: build dropdowns and wire up events
   --------------------------------------------------------------------- */
function init() {
    // Sort codes alphabetically so the long list is easy to scan.
    const codes = Object.keys(currencyToCountry).sort();

    for (const code of codes) {
        fromSelect.add(new Option(code, code));
        toSelect.add(new Option(code, code));
    }

    // Sensible defaults: USD -> INR.
    fromSelect.value = "USD";
    toSelect.value   = "INR";

    // Update flags whenever a selection changes.
    fromSelect.addEventListener("change", () => updateFlag(fromSelect, fromFlag));
    toSelect.addEventListener("change", () => updateFlag(toSelect, toFlag));

    swapBtn.addEventListener("click", swapCurrencies);
    form.addEventListener("submit", handleConvert);

    // Set initial flags.
    updateFlag(fromSelect, fromFlag);
    updateFlag(toSelect, toFlag);
}

/* ---------------------------------------------------------------------
   Update a flag image to match the selected currency.
   Falls back to a neutral placeholder if the flag image fails to load.
   --------------------------------------------------------------------- */
function updateFlag(selectEl, imgEl) {
    const country = currencyToCountry[selectEl.value];
    imgEl.onerror = () => {
        imgEl.onerror = null;          // prevent an infinite error loop
        imgEl.src = FLAG_PLACEHOLDER;
    };
    imgEl.src = `https://flagsapi.com/${country}/flat/64.png`;
    imgEl.alt = `${selectEl.value} flag`;
}

/* ---------------------------------------------------------------------
   Swap the From / To currencies (and their flags)
   --------------------------------------------------------------------- */
function swapCurrencies() {
    [fromSelect.value, toSelect.value] = [toSelect.value, fromSelect.value];
    updateFlag(fromSelect, fromFlag);
    updateFlag(toSelect, toFlag);
    setMessage("Currencies swapped. Click Convert to update.", "");
}

/* ---------------------------------------------------------------------
   Display a message, optionally styled as "error" or "success"
   --------------------------------------------------------------------- */
function setMessage(text, type = "") {
    resultMsg.textContent = text;
    resultMsg.className = "msg" + (type ? " " + type : "");
}

/* ---------------------------------------------------------------------
   Toggle the loading state on the Convert button
   --------------------------------------------------------------------- */
function setLoading(isLoading) {
    convertBtn.classList.toggle("loading", isLoading);
    convertBtn.disabled = isLoading;
}

/* ---------------------------------------------------------------------
   Fetch the exchange rate from "from" to "to".
   Tries the primary API first, then falls back to a secondary source.
   Returns the numeric rate, or throws on total failure.
   --------------------------------------------------------------------- */
async function fetchRate(from, to) {
    // --- Attempt 1: primary API ---
    try {
        const res = await fetch(PRIMARY_API(from));
        if (res.ok) {
            const data = await res.json();
            if (data && data.rates && data.rates[to] != null) {
                return data.rates[to];
            }
        }
    } catch (_) {
        // Ignore and try the fallback.
    }

    // --- Attempt 2: fallback API ---
    try {
        const res = await fetch(FALLBACK_API(from));
        if (res.ok) {
            const data = await res.json();
            const rates = data[from.toLowerCase()];
            const rate = rates && rates[to.toLowerCase()];
            if (rate != null) return rate;
        }
    } catch (_) {
        // Fall through to the thrown error below.
    }

    throw new Error("Unable to fetch exchange rate.");
}

/* ---------------------------------------------------------------------
   Handle the Convert action
   --------------------------------------------------------------------- */
async function handleConvert(event) {
    event.preventDefault();

    const from = fromSelect.value;
    const to   = toSelect.value;
    const amount = parseFloat(amountInput.value);

    // Validate: amount must be a number greater than zero.
    if (isNaN(amount) || amount <= 0) {
        setMessage("Please enter an amount greater than zero.", "error");
        amountInput.focus();
        return;
    }

    setLoading(true);
    setMessage("Fetching latest rates…", "");

    try {
        const rate = await fetchRate(from, to);
        const converted = (amount * rate).toFixed(2);

        // Output format: "USD 100 = INR 8350.00"
        setMessage(`${from} ${amount} = ${to} ${converted}`, "success");
    } catch (err) {
        setMessage("Something went wrong. Please check your connection and try again.", "error");
    } finally {
        setLoading(false);
    }
}

/* ----- Start the app ----- */
init();
