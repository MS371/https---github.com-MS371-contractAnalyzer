# 📄 Contract Analyzer

A **GenAI-powered Contract Analyzer** that helps users understand, evaluate, and assess legal contracts with ease. The application analyzes contracts, explains clauses in simple language, identifies potential risks, and provides actionable insights using Generative AI.

---

## 🚀 Features

* 🔍 **Contract Analysis** – Upload or paste contracts (Employment, Vendor, Lease, Service, etc.)
* 🧠 **AI-Powered Insights** – Clause-by-clause explanation in plain English
* ⚠️ **Risk Identification** – Highlights unfavorable or risky clauses
* 📊 **Risk Scoring** – Overall contract risk score for quick decision-making
* ✍️ **Suggestions** – Recommends better or safer alternative clauses
* 🇮🇳 **Compliance Check** – Designed with Indian legal context in mind
* 🌐 **Web-Based UI** – Built with Streamlit / modern frontend (as applicable)

---

## 🛠️ Tech Stack

* **Frontend**: Streamlit / HTML / CSS / Bootstrap
* **Backend**: Python
* **AI Model**: Gemini API / OpenAI API (configurable)
* **Frameworks & Tools**:

  * LangChain / GenAI SDK (if used)
  * Vercel / Firebase (for deployment)

---

## 📂 Project Structure

```bash
contract-analyzer/
│── app.py                # Main application file
│── requirements.txt      # Python dependencies
│── .env.example          # Environment variable template
│── utils/                # Helper functions (parsing, prompts, scoring)
│── prompts/              # AI prompt templates
│── README.md             # Project documentation
```

---

## 🔐 Environment Variables

Create a `.env` file and add the following:

```env
GEMINI_API_KEY=your_gemini_api_key
OPENAI_API_KEY=your_openai_api_key
GOOGLE_API_KEY=your_google_api_key
```

⚠️ **Do not commit your API keys to GitHub.**

---

## ▶️ How to Run Locally

1. **Clone the repository**

```bash
git clone https://github.com/your-username/contract-analyzer.git
cd contract-analyzer
```

2. **Create a virtual environment (optional but recommended)**

```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install dependencies**

```bash
pip install -r requirements.txt
```

4. **Run the application**

```bash
streamlit run app.py
```

---

## 🌍 Deployment

* Deployed using **Vercel** / **Firebase Studio**
* Ensure environment variables are added in the deployment platform settings
* Restart the deployment after adding API keys

---

## 🧪 Example Use Cases

* Students understanding employment contracts
* Startups reviewing vendor or service agreements
* Freelancers checking clauses before signing
* SMB owners identifying legal risks early

---

## 📌 Future Enhancements

* PDF upload & OCR support
* Multi-language contract analysis
* Clause comparison across contracts
* Downloadable analysis report (PDF)



## 📜 Disclaimer

This tool provides **AI-generated insights** and does **not constitute legal advice**. Always consult a qualified legal professional before making legal decisions.

---

⭐ If you like this project, don’t forget to star the repository!

