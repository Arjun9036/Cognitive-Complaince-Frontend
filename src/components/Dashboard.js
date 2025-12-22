import React, { useState, useCallback, useMemo, useEffect } from "react";
import axios from "axios";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import html2canvas from "html2canvas";
import {
  Loader2, AlertTriangle, Upload, FileText, CheckCircle, BarChart3,
  LayoutGrid, ShieldAlert, Database, PieChart as PieChartIcon,
  BarChart2, TrendingUp, XCircle, Users, Sparkles, Download,
  RotateCw,
} from "lucide-react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart,
  Bar, XAxis, YAxis, CartesianGrid, Legend,
} from "recharts";

// --- Configuration ---
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8000";
const STORAGE_KEY = process.env.REACT_APP_STORAGE_KEY || "complianceAppResults";

const RISK_CATEGORY_CONFIG = {
  "Compliance Breach": { color: "#ef4444" },
  "Legal / Enforcement": { color: "#dc2626" },
  "Financial Risk": { color: "#f59e0b" },
  "Fraud & Misconduct": { color: "#a855f7" },
  "Consumer Protection": { color: "#3b82f6" },
  "Default": { color: "#64748b" },
};

const getRiskColor = (category) => RISK_CATEGORY_CONFIG[category]?.color || RISK_CATEGORY_CONFIG.Default.color;

// --- Animation Variants ---
const fadeIn = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } };
const fadeInUp = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -20 } };

// =================================================================================
// --- 1. GENERIC & REUSABLE UI COMPONENTS ---
// =================================================================================

const Card = ({ children, className = "", ...props }) => (
  <motion.div
    className={`bg-white border border-slate-200/80 rounded-xl shadow-sm ${className}`}
    {...props}
  >
    {children}
  </motion.div>
);

const CardContent = ({ children, className = "" }) => (
  <div className={`p-4 sm:p-6 ${className}`}>{children}</div>
);

const Button = ({ children, onClick, variant = 'primary', size = 'default', disabled = false, className = '' }) => {
  const baseStyles = "inline-flex items-center justify-center rounded-md text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";
  const variantStyles = {
    primary: "bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm shadow-indigo-500/20",
    outline: "border border-slate-300 bg-transparent hover:bg-slate-100",
  };
  const sizeStyles = {
    default: "h-10 py-2 px-4",
    lg: "h-12 px-8 rounded-lg text-base",
  };
  return (
    <button onClick={onClick} disabled={disabled} className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}>
      {children}
    </button>
  );
};

const Badge = ({ children, color, className = '' }) => (
  <span
    className={`inline-flex items-center rounded-full border-0 px-2.5 py-0.5 text-xs font-semibold ${className}`}
    style={{ color: color, backgroundColor: `${color}2A` }} 
  >
    {children}
  </span>
);

const EmptyState = ({ icon: Icon, title, message }) => (
  <Card>
    <CardContent className="flex flex-col items-center justify-center py-12 text-center">
      <div className="p-4 bg-slate-100 rounded-full w-fit mx-auto mb-4">
        <Icon className="h-12 w-12 text-slate-400" />
      </div>
      <h3 className="text-xl font-semibold text-slate-800">{title}</h3>
      <p className="text-slate-500">{message}</p>
    </CardContent>
  </Card>
);


// =================================================================================
// --- 2. APP-SPECIFIC COMPONENTS ---
// =================================================================================

// --- Welcome & Upload Screen Components ---
const FileUploadZone = ({ onUpload, analyzing }) => {
  const [file, setFile] = useState(null);
  const onDrop = useCallback(acceptedFiles => {
    if (acceptedFiles.length > 0) setFile(acceptedFiles[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false
  });

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4 sm:p-8">
        <div {...getRootProps()} className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all group ${isDragActive ? "border-indigo-600 bg-indigo-50/80 scale-[1.02]" : "border-slate-300 hover:border-indigo-400 hover:bg-slate-50/80"}`}>
          <input {...getInputProps()} />
          <div className="flex flex-col items-center space-y-4">
            <motion.div whileHover={{ scale: 1.1 }} className={`p-4 rounded-full transition-all ${isDragActive ? "bg-indigo-100 scale-110" : "bg-slate-100 group-hover:bg-indigo-50"}`}>
              <Upload className={`h-8 w-8 ${isDragActive ? "text-indigo-600" : "text-slate-500"}`} />
            </motion.div>
            <div className="space-y-1">
              <h3 className="font-semibold text-lg text-slate-800">{isDragActive ? "Drop your PDF here" : "Upload Compliance Document"}</h3>
              <p className="text-sm text-slate-500">Drag & drop or click to browse</p>
            </div>
          </div>
        </div>
        <AnimatePresence>
          {file && (
            <motion.div {...fadeInUp} className="mt-6 p-4 bg-slate-100 rounded-lg">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center space-x-3 min-w-0">
                  <div className="p-2 bg-indigo-100/80 rounded-lg"><FileText className="h-5 w-5 text-indigo-600" /></div>
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-slate-800 truncate">{file.name}</p>
                    <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>
                <Button onClick={() => onUpload(file)} disabled={analyzing} size="lg" className="w-full sm:w-auto flex-shrink-0">
                  {analyzing ? <><Loader2 className="h-5 w-5 animate-spin mr-2" />Analyzing...</> : <><Sparkles className="h-5 w-5 mr-2" />Analyze Document</>}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
};

const FeatureHighlight = ({ icon: Icon, title, description, index }) => (
  <Card initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + index * 0.1 }} className="text-center">
    <CardContent className="flex flex-col items-center space-y-4">
      <div className="p-4 bg-indigo-100 rounded-full">
        <Icon className="h-8 w-8 text-indigo-600" />
      </div>
      <div className="space-y-1">
        <h4 className="text-lg font-semibold text-slate-900">{title}</h4>
        <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
      </div>
    </CardContent>
  </Card>
);

const AnalyzingIndicator = () => (
    <Card>
        <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="text-center space-y-6">
                <div className="relative">
                    <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center">
                        <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
                    </div>
                    <div className="absolute -inset-2 bg-indigo-100 rounded-full animate-ping" />
                </div>
                <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-slate-800">Analyzing Document</h3>
                    <p className="text-slate-500 max-w-md">Our AI is processing your file. This may take a moment.</p>
                </div>
            </div>
        </CardContent>
    </Card>
);

// --- Results View Components ---

const StatsCard = ({ icon: Icon, title, value, subtitle, color = "indigo" }) => (
  <Card className="transition-all duration-300 hover:shadow-lg hover:-translate-y-1 flex flex-col">
    <CardContent className="flex-grow">
      <div className="flex items-start justify-between h-full">
        <div className="space-y-1 overflow-hidden flex flex-col">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900" style={{ wordBreak: 'break-word' }}>
            {value}
          </p>
          {subtitle && <p className="text-xs text-slate-500 mt-auto pt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-full bg-${color}-100 flex-shrink-0 ml-2 sm:ml-4`}>
          <Icon className={`h-6 w-6 text-${color}-600`} />
        </div>
      </div>
    </CardContent>
  </Card>
);

const RiskCard = ({ risk, index }) => {
  const color = getRiskColor(risk.risk_categories?.[0]);
  return (
    <Card
      className="transition-all duration-200 hover:shadow-md border-l-4"
      style={{ borderLeftColor: color }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
    >
      <div className="p-4 space-y-4">
        <p className="text-sm text-slate-800 leading-relaxed">
          <strong className="text-slate-900">Sentence (Page {risk.page}):</strong> {risk.sentence}
        </p>

        {risk.risk_keywords_found && risk.risk_keywords_found.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-200/80">
            <strong className="text-xs font-semibold text-slate-600 mr-2">Identified Keywords:</strong>
            {risk.risk_keywords_found.map((word, i) => (
              <span key={i} className="px-2 py-0.5 bg-amber-100 text-amber-800 text-xs font-medium rounded">
                {word}
              </span>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <strong className="text-xs font-semibold text-slate-600 mr-2">
            {risk.risk_categories?.length > 1 ? 'Categories:' : 'Category:'}
          </strong>
          {risk.risk_categories?.map(cat => <Badge key={cat} color={getRiskColor(cat)}>{cat}</Badge>)}
        </div>
      </div>
    </Card>
  );
};
const TabNavigation = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'risks', label: 'Risk Details', icon: AlertTriangle },
    { id: 'entities', label: 'Entities', icon: Users }
  ];
  return (
    <div className="bg-white rounded-lg shadow-sm p-2 flex flex-col sm:flex-row items-center gap-2 flex-wrap">
      {tabs.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => setActiveTab(id)}
          className={`w-full sm:w-auto flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold rounded-md transition-colors ${activeTab === id ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`}
        >
          <Icon size={16} />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
};

// --- View Panels (Dashboard, Risks, Entities) ---

const DashboardView = ({ results, isPrinting = false }) => {
  const [selectedCategory, setSelectedCategory] = useState(null);

  const { chartData, topRisks } = useMemo(() => {
    if (!results?.risk_sentences) return { chartData: [], topRisks: [] };
    const counts = results.risk_sentences.flatMap(s => s.risk_categories || [])
      .reduce((acc, cat) => {
        if (RISK_CATEGORY_CONFIG[cat]) acc[cat] = (acc[cat] || 0) + 1;
        return acc;
      }, {});

    const data = Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    const topValue = data[0]?.value || 0;
    const top = topValue > 0 ? data.filter(d => d.value === topValue) : [];

    return { chartData: data, topRisks: top };
  }, [results]);

  const filteredRiskCount = selectedCategory ? (chartData.find(d => d.name === selectedCategory)?.value || 0) : (results.risk_sentences?.length || 0);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/80 backdrop-blur-sm p-3 rounded-lg border border-slate-200 shadow-md">
          <p className="font-semibold text-slate-800">{`${label}`}</p>
          <p className="text-sm text-indigo-600">{`Count: ${payload[0].value}`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div id="dashboard-view" {...fadeInUp} className="space-y-6 bg-slate-50 p-4 rounded-lg">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Compliance Dashboard</h2>
          <p className="text-slate-500">Comprehensive analysis of your document.</p>
        </div>
        {selectedCategory && <Button variant="outline" onClick={() => setSelectedCategory(null)} className="group self-start sm:self-center"><XCircle className="h-4 w-4 mr-2 group-hover:text-red-500" /> Clear Filter</Button>}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard icon={Database} title="Total Entities" value={results.entities?.length || 0} color="sky" />
        <StatsCard icon={ShieldAlert} title="Risk Sentences" value={filteredRiskCount} subtitle={selectedCategory || "Total identified"} color="red" />
        <StatsCard icon={TrendingUp} title="Top Risk(s)" value={topRisks.map(r => r.name).join(' & ') || 'N/A'} subtitle={topRisks.length > 0 ? `${topRisks[0].value} instances each` : 'No risks found'} color="amber" />
        <StatsCard icon={Users} title="Risk Categories" value={chartData.length} subtitle="Unique categories found" color="indigo" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-2">
          <CardContent className="!p-4 h-full flex flex-col">
            <h3 className="font-semibold text-slate-800 px-2 mb-2">Risk Distribution</h3>
            {chartData.length > 0 ? (
              <div className="flex-grow flex flex-col justify-center">
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Tooltip content={<CustomTooltip />} />
                    <Pie data={chartData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value" nameKey="name" isAnimationActive={!isPrinting}>
                      {chartData.map(e => <Cell key={e.name} fill={getRiskColor(e.name)} className="transition-opacity duration-300" style={{ opacity: !selectedCategory || selectedCategory === e.name ? 1 : 0.25 }} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-x-3 gap-y-2 justify-center mt-2">
                  {chartData.map(e => (
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} key={e.name} onClick={() => setSelectedCategory(selectedCategory === e.name ? null : e.name)} className="flex items-center space-x-2 px-2 py-1 rounded-md transition-all text-slate-700" style={{ opacity: !selectedCategory || selectedCategory === e.name ? 1 : 0.6, backgroundColor: selectedCategory === e.name ? `${getRiskColor(e.name)}2A` : 'transparent' }}>
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getRiskColor(e.name) }} />
                      <span className="text-xs font-medium">{e.name}</span>
                    </motion.button>
                  ))}
                </div>
              </div>
            ) : <div className="h-full flex items-center justify-center text-slate-500"><div className="text-center space-y-2"><PieChartIcon className="h-12 w-12 mx-auto opacity-50" /><p>No risk data available</p></div></div>}
          </CardContent>
        </Card>
        <Card className="lg:col-span-3">
          <CardContent className="!p-4">
            <h3 className="font-semibold text-slate-800 px-2 mb-4">Category Breakdown</h3>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 80 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} angle={-45} textAnchor="end" height={100} interval={0} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f1f5f9' }} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]} isAnimationActive={!isPrinting}>
                    {chartData.map(e => <Cell key={e.name} fill={getRiskColor(e.name)} className="transition-opacity duration-300" style={{ opacity: !selectedCategory || selectedCategory === e.name ? 1 : 0.25 }} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="h-[320px] flex items-center justify-center text-slate-500"><div className="text-center space-y-2"><BarChart2 className="h-12 w-12 mx-auto opacity-50" /><p>No category data available</p></div></div>}
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
};

const RiskDetailsView = ({ results }) => (
  <motion.div {...fadeInUp} className="space-y-6">
    <div className="space-y-1">
      <h2 className="text-2xl font-bold tracking-tight text-slate-900">Risk Analysis Details</h2>
      <p className="text-slate-500">Detailed breakdown of identified compliance risks.</p>
    </div>
    {results.risk_sentences?.length > 0 ? (
      <div className="space-y-4">
        {results.risk_sentences.map((risk, i) => <RiskCard key={i} index={i} risk={risk} />)}
      </div>
    ) : (
      <EmptyState icon={CheckCircle} title="All Clear!" message="No compliance risks were detected in the document." />
    )}
  </motion.div>
);

const EntitiesView = ({ results }) => {
  if (!results.entities || results.entities.length === 0) {
    return (
      <motion.div {...fadeInUp} className="space-y-6">
        <div className="space-y-1"><h2 className="text-2xl font-bold tracking-tight text-slate-900">Extracted Entities</h2><p className="text-slate-500">All entities identified from your document.</p></div>
        <EmptyState icon={Users} title="No Entities Found" message="No extractable entities were identified." />
      </motion.div>
    );
  }

  const headers = Object.keys(results.entities[0]);

  return (
    <motion.div {...fadeInUp} className="space-y-6">
      <div className="space-y-1"><h2 className="text-2xl font-bold tracking-tight text-slate-900">Extracted Entities</h2><p className="text-slate-500">All entities identified from your document.</p></div>
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50">
                <tr>
                  {headers.map(key => (
                    <th key={key} className="px-6 py-4 text-left font-semibold text-slate-600 uppercase tracking-wider">
                      {key.replace(/_/g, ' ')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {results.entities.map((entity, i) => (
                  <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                    {headers.map((key) => (
                      <td key={key} className="px-6 py-4 text-slate-700 whitespace-nowrap">
                        {String(entity[key])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};


// =================================================================================
// --- 3. MAIN APP COMPONENT & LOGIC ---
// =================================================================================

function App() {
  const [appState, setAppState] = useState('welcome'); // 'welcome', 'analyzing', 'results'
  const [error, setError] = useState(null);
  const [results, setResults] = useState(null);
  const [activeView, setActiveView] = useState('dashboard');
  const [isDownloading, setIsDownloading] = useState(false);

  // --- UPDATED: Effect to load results + Check 60s Expiration ---
  useEffect(() => {
    try {
      const savedItem = localStorage.getItem(STORAGE_KEY);
      if (savedItem) {
        const parsedItem = JSON.parse(savedItem);
        
        // Handle both old format (direct data) and new format (data + timestamp)
        const data = parsedItem.timestamp ? parsedItem.data : parsedItem;
        const timestamp = parsedItem.timestamp || 0;
        const now = Date.now();

        // If it has a timestamp and > 60 seconds have passed, clear session
        if (parsedItem.timestamp && (now - timestamp > 60000)) {
            console.log("Session expired (60s limit). Clearing data.");
            localStorage.removeItem(STORAGE_KEY);
            setAppState('welcome');
        } else {
            // Otherwise load the data
            setResults(data);
            setAppState('results');
        }
      }
    } catch (e) {
      console.error("Failed to parse results from localStorage:", e);
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  // --- UPDATED: Save Timestamp on Upload ---
  const handleUpload = async (file) => {
    if (!file) return;
    setAppState('analyzing');
    setError(null);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post(`${API_BASE_URL}/analyze`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResults(res.data);
      
      // SAVE with Timestamp
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
          data: res.data,
          timestamp: Date.now()
      }));
      
      setAppState('results');
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'An unknown analysis error occurred.');
      setAppState('welcome');
    }
  };

  const handleReset = () => {
    setAppState('welcome');
    setResults(null);
    setError(null);
    setActiveView('dashboard');
    localStorage.removeItem(STORAGE_KEY);
  };

  // --- UPDATED: Deployment Friendly Download ---
  const handleDownloadPdf = async () => {
    const dashboardElement = document.getElementById('dashboard-view');
    
    // Ensure we are on Dashboard view
    if (activeView !== 'dashboard') {
        alert("Please switch to the Dashboard tab to download the report.");
        return;
    }
    
    if (!dashboardElement || !results) return;

    setIsDownloading(true);

    // Give React a moment to re-render with animations disabled
    await new Promise(resolve => setTimeout(resolve, 1000));

    try {
      const canvas = await html2canvas(dashboardElement, {
        scale: 2,
        backgroundColor: '#f8fafc', // slate-50
        useCORS: true,     // KEEP TRUE
        allowTaint: false, // SET FALSE for Deployment Security
        logging: false,
        scrollY: -window.scrollY, // Fix white space on scroll
        windowWidth: document.documentElement.offsetWidth,
        windowHeight: document.documentElement.offsetHeight
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;
      let yPos = 20;

      // --- PDF Header ---
      pdf.setFontSize(22);
      pdf.setTextColor(45, 55, 72);
      pdf.text("Cognitive Compliance Report", pdfWidth / 2, yPos, { align: 'center' });
      yPos += 10;
      pdf.setFontSize(11);
      pdf.setTextColor(100, 116, 139);
      pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, pdfWidth / 2, yPos, { align: 'center' });
      yPos += 15;

      // --- Dashboard Summary Image ---
      pdf.setFontSize(16);
      pdf.setTextColor(45, 55, 72);
      pdf.text("Dashboard Summary", 14, yPos);
      yPos += 5;
      pdf.addImage(imgData, 'PNG', 10, yPos, pdfWidth - 20, imgHeight);

      // --- Risk Details Table ---
      if (results.risk_sentences?.length > 0) {
        pdf.addPage();
        pdf.setFontSize(16);
        pdf.text("Detailed Risk Analysis", 14, 20);
        autoTable(pdf,{
          startY: 28,
          head: [['Page', 'Risk Categories', 'Sentence']],
          body: results.risk_sentences.map(risk => [
            risk.page,
            risk.risk_categories.join(', '),
            risk.sentence,
          ]),
          theme: 'striped',
          headStyles: { fillColor: [74, 85, 104] },
          styles: { fontSize: 9, cellPadding: 2.5 },
          columnStyles: { 2: { cellWidth: 'auto' } },
        });
      }

      // --- Extracted Entities Table ---
      if (results.entities?.length > 0) {
        pdf.addPage();
        pdf.setFontSize(16);
        pdf.text("Extracted Entities", 14, 20);
        autoTable(pdf,{
          startY: 28,
          head: [Object.keys(results.entities[0]).map(k => k.replace(/_/g, ' ').toUpperCase())],
          body: results.entities.map(e => Object.values(e).map(String)),
          theme: 'grid',
          headStyles: { fillColor: [74, 85, 104] },
          styles: { fontSize: 9, cellPadding: 2.5 },
        });
      }

      const fileName = `compliance-report-${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
    } catch (pdfError) {
      console.error("Failed to generate PDF:", pdfError);
      setError("Could not generate the PDF report. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };


  const renderCurrentView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView results={results} isPrinting={isDownloading} />;
      case 'risks':
        return <RiskDetailsView results={results} />;
      case 'entities':
        return <EntitiesView results={results} />;
      default:
        return <DashboardView results={results} isPrinting={isDownloading} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/30">
              <LayoutGrid className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Cognitive Compliance Platform</h1>
              <p className="text-slate-500">AI-powered compliance document analysis</p>
            </div>
          </div>
          {appState === 'results' && (
            <motion.div {...fadeIn} className="flex items-center gap-2">
              <Button onClick={handleReset} variant="outline" className="flex-shrink-0">
                <RotateCw className="h-4 w-4 mr-2" />
                Start Over
              </Button>
              <Button onClick={handleDownloadPdf} variant="primary" className="flex-shrink-0" disabled={isDownloading}>
                {isDownloading ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Generating...</>
                ) : (
                  <><Download className="h-4 w-4 mr-2" />Download Report</>
                )}
              </Button>
            </motion.div>
          )}
        </header>

        {error && (
            <motion.div {...fadeIn} className="p-4 bg-red-100 border-l-4 border-red-500 text-red-800 rounded-r-lg">
                <div className="flex items-center">
                    <AlertTriangle className="h-6 w-6 mr-3"/>
                    <div>
                        <p className="font-bold">An Error Occurred</p>
                        <p className="text-sm">{error}</p>
                    </div>
                </div>
            </motion.div>
        )}

        <main>
          <AnimatePresence mode="wait">
            {appState === 'results' ? (
              <motion.div key="results-view" {...fadeIn} className="space-y-6">
                <TabNavigation activeTab={activeView} setActiveTab={setActiveView} />
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeView}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    {renderCurrentView()}
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            ) : (
              <motion.div key="welcome-view" {...fadeIn} className="space-y-8">
                <FileUploadZone onUpload={handleUpload} analyzing={appState === 'analyzing'} />
                {appState === 'welcome' && (
                   <Card>
                      <CardContent className="space-y-8 !p-10">
                          <div className="text-center">
                              <h2 className="text-2xl font-bold tracking-tight text-slate-900">Automated Compliance Analysis</h2>
                              <p className="mt-2 text-lg text-slate-500">
                                  Analyze, detect, and visualize risks in your compliance documents.
                              </p>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                              <FeatureHighlight index={0} icon={FileText} title="1. Upload Document" description="Securely upload your PDF for an AI-powered examination." />
                              <FeatureHighlight index={1} icon={ShieldAlert} title="2. Detect Risks" description="Our engine identifies potential compliance violations and extracts key entities." />
                              <FeatureHighlight index={2} icon={BarChart3} title="3. Visualize Insights" description="Explore findings with an interactive dashboard and detailed reports." />
                          </div>
                      </CardContent>
                  </Card>
                )}
                {appState === 'analyzing' && <AnalyzingIndicator />}
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export default App;
