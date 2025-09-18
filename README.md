# 🧠 Cognitive Compliance  
**AI-Powered Regulatory Scanning & Risk Mitigation System**  

Cognitive Compliance is an intelligent platform that automates **regulatory document scanning, risk identification, and compliance management** using **NLP, NER, and machine learning**.  
It helps organizations detect compliance gaps early, reduce manual review costs, and strengthen regulatory risk management.  

---

## 🚀 Features  
- 📑 Parse regulatory and contractual documents (PDF/DOCX/TXT).  
- 🔎 Named Entity Recognition (NER) for extracting laws, obligations, organizations, penalties, and deadlines.  
- ⚖️ Risk detection engine that highlights **non-compliance and obligations**.  
- 📊 Dual export formats: **JSON + CSV**.  
- 📝 Contextual insights with **page numbers and sentence mapping**.  
- 🌐 Dashboard integration ready (**React + Django/AWS cloud**).  

---

## 🏗️ Architecture  
```
📂 Cognitive-Compliance
├── ui-dashboard/  #React-based frontend
│── Backend/    # Django backend + AWS integration       
│   └── services/        # NER pipeline + utilities
│       ├── ner_pipeline.py
│       └── utils/text_utils.py
├── data/                # Sample regulatory docs
├── outputs/             # JSON + CSV results
└── README.md
```

---

## ⚙️ Tech Stack  
- **Frontend:** React, TailwindCSS, ShadCN/UI  
- **Backend:** Django + Django REST Framework  
- **Cloud:** AWS RDS (PostgreSQL), S3 (storage), EC2/Render deployment  
- **AI/ML:** spaCy / HuggingFace Transformers, PyTorch  
- **Utilities:** Pandas, NumPy, PDFPlumber / PyPDF2  

---

## 📖 How It Works  
1. **Upload** a regulatory or contractual document.  
2. **Pipeline Processing** with custom **NER + risk detection** models.  
3. **Entity Filtering** for compliance-related entities.  
4. **Risk Signal Mapping** for obligations and penalties.  
5. **Results Export** to JSON and CSV (with context).  

---

## 🛠️ Installation  

### 1. Clone Repository  
```bash
git clone https://github.com/your-username/cognitive-compliance.git
cd cognitive-compliance
```

### 2. Backend Setup  
```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

### 3. Frontend Setup  
```bash
cd ui-dashboard
npm install
npm run dev
```

### 4. Environment Variables  
Create `.env` files:  

**Backend**  
```env
MONGODB_URI=xxxx
MONGO_DB=xxxx
```

**Frontend**  
```env
VITE_API_URL=http://localhost:8000
```

---

## 📊 Example Output  

**JSON**  
```json
{
  "document": "financial_regulation.pdf",
  "entities": [
    {"type": "LAW", "text": "GDPR", "page": 2, "sentence": "This contract must comply with GDPR regulations."},
    {"type": "DATE", "text": "2025-12-31", "page": 3, "sentence": "All obligations must be fulfilled by 2025-12-31."}
  ],
  "risk_signals": [
    {"type": "Penalty", "severity": "High", "context": "Failure to comply may result in fines."}
  ]
}
```

**CSV**  

| Entity Type | Extracted Text | Page | Sentence Context | Risk Signal | Severity |
|-------------|----------------|------|------------------|-------------|----------|
| LAW         | GDPR           | 2    | This contract must comply with GDPR regulations. | -           | -        |
| DATE        | 2025-12-31     | 3    | All obligations must be fulfilled by 2025-12-31. | Deadline    | Medium   |

---

## 🎯 Use Cases  
- 📘 **Legal Teams** – Faster compliance review.  
- 🏦 **Banking & Finance** – Adherence to GDPR, Basel III, etc.  
- 🏥 **Healthcare** – HIPAA & clinical compliance.  
- 🏭 **Manufacturing** – Vendor & safety compliance.  

---

## 🛤️ Roadmap  
- [x] Document ingestion + NER pipeline  
- [x] JSON & CSV export with context  
- [ ] Risk classification with ML/LLMs  
- [ ] Real-time compliance monitoring dashboard  
- [ ] Full AWS deployment  

---

## 🤝 Contributing  
Contributions are welcome!  
1. Fork the repo  
2. Create a feature branch  
3. Submit a PR 🚀  

---

## 📜 License  
MIT License  

---

## 👨‍💻 Author  
**Arjun Goyal**  
- Software Engineer | AI & Compliance Systems  
- [LinkedIn](https://www.linkedin.com/in/arjun-goyal-0276241ab) | [GitHub](https://github.com/Arjun9036)  
