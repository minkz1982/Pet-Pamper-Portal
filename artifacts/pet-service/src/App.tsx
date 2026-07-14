import React, { useState, useEffect } from "react";
import { 
  Bird, 
  Dog, 
  Snail, 
  ArrowLeft, 
  Clock, 
  CheckCircle2, 
  CreditCard, 
  Banknote,
  Minus,
  Plus,
  Settings,
  BarChart3,
  Wrench,
  DollarSign,
  Trash2,
  Pencil,
  Users,
  UserCheck,
  TrendingUp,
  CalendarDays,
  Receipt,
  X,
  Eye,
  EyeOff,
  Lock,
  LogIn
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Types
type AnimalType = "Reptilians" | "Birds" | "Mammals" | null;

interface ServiceItem {
  id: string;
  name: string;
  price: number;
  durationMins: number;
  isPerNight?: boolean;
  isSurgery?: boolean;
  availableFor: Array<"Mammals" | "Birds" | "Reptilians">;
}

const DEFAULT_SERVICES: ServiceItem[] = [
  { id: "cut-nails",      name: "Cut Nails",            price: 12,  durationMins: 20,  availableFor: ["Mammals","Birds","Reptilians"] },
  { id: "trim-fur",       name: "Trim Fur",              price: 25,  durationMins: 45,  availableFor: ["Mammals"] },
  { id: "clean-teeth",    name: "Clean Teeth",           price: 18,  durationMins: 30,  availableFor: ["Mammals"] },
  { id: "doctor-appt",    name: "Doctor Appointment",    price: 50,  durationMins: 30,  availableFor: ["Mammals","Birds","Reptilians"] },
  { id: "surgery",        name: "Surgery",               price: 250, durationMins: 120, availableFor: ["Mammals"], isSurgery: true },
  { id: "pet-hotel",      name: "Pet Hotel",             price: 40,  durationMins: 0,   availableFor: ["Mammals","Birds","Reptilians"], isPerNight: true },
  { id: "flea-tick",      name: "Flea & Tick Treatment", price: 35,  durationMins: 30,  availableFor: ["Mammals"] },
  { id: "shower-bath",    name: "Shower & Bath",         price: 28,  durationMins: 40,  availableFor: ["Mammals"] },
  { id: "scabies",        name: "Scabies Treatment",     price: 45,  durationMins: 45,  availableFor: ["Mammals"] },
];

interface Currency {
  code: string;
  symbol: string;
  name: string;
  position: "before" | "after";
}

const CURRENCIES: Currency[] = [
  { code: "USD", symbol: "$",  name: "US Dollar",       position: "before" },
  { code: "EUR", symbol: "€",  name: "Euro",             position: "before" },
  { code: "GBP", symbol: "£",  name: "British Pound",   position: "before" },
  { code: "IDR", symbol: "Rp", name: "Indonesian Rupiah", position: "before" },
  { code: "JPY", symbol: "¥",  name: "Japanese Yen",    position: "before" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar", position: "before" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar", position: "before" }
];

interface Transaction {
  id: string;
  timestamp: string;
  services: Array<{ id: string; name: string; price: number; quantity: number }>;
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: "online" | "cashier";
  currency: string;
  assignedStaff?: string;
  animalType?: string;
}

interface StaffMember {
  id: string;
  name: string;
  role: "Doctor" | "Groomer";
  available: boolean;
}

const DEFAULT_STAFF: StaffMember[] = [
  { id: "staff-1", name: "Dr. Sarah Mitchell",  role: "Doctor",  available: true },
  { id: "staff-2", name: "Dr. James Torres",    role: "Doctor",  available: true },
  { id: "staff-3", name: "Groomer Alex Rivera", role: "Groomer", available: true },
  { id: "staff-4", name: "Groomer Maria Santos",role: "Groomer", available: true },
];

const TAX_RATE = 0.11;

type Step = 1 | 2 | "2b" | 3 | 4 | "5A" | "5A-Done" | "5B" | "5B-Done" | "admin" | "cashier" | "cashier-login";

export default function App() {
  // Config state
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [currency, setCurrency] = useState<Currency>(CURRENCIES[0]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [taxRate, setTaxRate] = useState<number>(TAX_RATE);
  const [cashierCreds, setCashierCreds] = useState<{ username: string; password: string }>({ username: "cashier", password: "1234" });

  // Initialize config
  useEffect(() => {
    const savedServices = localStorage.getItem("pawscare_services");
    if (savedServices) {
      try {
        const parsed: ServiceItem[] = JSON.parse(savedServices);
        const existingIds = new Set(parsed.map(s => s.id));
        const merged = [...parsed, ...DEFAULT_SERVICES.filter(s => !existingIds.has(s.id))];
        setServices(merged);
        localStorage.setItem("pawscare_services", JSON.stringify(merged));
      } catch { setServices(DEFAULT_SERVICES); }
    } else {
      setServices(DEFAULT_SERVICES);
      localStorage.setItem("pawscare_services", JSON.stringify(DEFAULT_SERVICES));
    }

    const savedCurrency = localStorage.getItem("pawscare_currency");
    if (savedCurrency) {
      try { 
        const code = JSON.parse(savedCurrency);
        const cur = CURRENCIES.find(c => c.code === code) || CURRENCIES[0];
        setCurrency(cur);
      } catch { setCurrency(CURRENCIES[0]); }
    } else {
      setCurrency(CURRENCIES[0]);
    }

    const savedTx = localStorage.getItem("pawscare_transactions");
    if (savedTx) {
      try { setTransactions(JSON.parse(savedTx)); } catch { setTransactions([]); }
    }

    const savedStaff = localStorage.getItem("pawscare_staff");
    if (savedStaff) {
      try { setStaff(JSON.parse(savedStaff)); } catch { setStaff(DEFAULT_STAFF); }
    } else {
      setStaff(DEFAULT_STAFF);
      localStorage.setItem("pawscare_staff", JSON.stringify(DEFAULT_STAFF));
    }

    const savedTax = localStorage.getItem("pawscare_tax_rate");
    if (savedTax) { try { setTaxRate(parseFloat(savedTax)); } catch {} }

    const savedCreds = localStorage.getItem("pawscare_cashier_creds");
    if (savedCreds) { try { setCashierCreds(JSON.parse(savedCreds)); } catch {} }
  }, []);

  const saveServices = (newServices: ServiceItem[]) => {
    setServices(newServices);
    localStorage.setItem("pawscare_services", JSON.stringify(newServices));
  };

  const saveCurrency = (code: string) => {
    const cur = CURRENCIES.find(c => c.code === code) || CURRENCIES[0];
    setCurrency(cur);
    localStorage.setItem("pawscare_currency", JSON.stringify(code));
  };

  const saveTransaction = (paymentMethod: "online" | "cashier") => {
    const subtotal = calculateSubtotal();
    const tax = subtotal * taxRate;
    const total = subtotal + tax;

    const txServices = Array.from(selectedServices).map(id => {
      const s = services.find(x => x.id === id)!;
      const quantity = s.isPerNight ? hotelNights : 1;
      return {
        id: s.id,
        name: s.name,
        price: s.price,
        quantity
      };
    });

    const tx: Transaction = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toISOString(),
      services: txServices,
      subtotal,
      tax,
      total,
      paymentMethod,
      currency: currency.code,
      assignedStaff: assignedStaff || undefined,
      animalType: animal || undefined,
    };

    const newTx = [...transactions, tx];
    setTransactions(newTx);
    localStorage.setItem("pawscare_transactions", JSON.stringify(newTx));
  };

  const clearAllData = () => {
    setTransactions([]);
    localStorage.removeItem("pawscare_transactions");
  };

  const saveStaff = (newStaff: StaffMember[]) => {
    setStaff(newStaff);
    localStorage.setItem("pawscare_staff", JSON.stringify(newStaff));
  };

  const formatPrice = (amount: number, forceCurrency?: Currency) => {
    const cur = forceCurrency || currency;
    const noDecimals = cur.code === "IDR" || cur.code === "JPY";
    const formatted = amount.toLocaleString('en-US', {
      minimumFractionDigits: noDecimals ? 0 : 2,
      maximumFractionDigits: noDecimals ? 0 : 2
    });
    return cur.position === "before" ? `${cur.symbol}${formatted}` : `${formatted} ${cur.symbol}`;
  };

  const [step, setStep] = useState<Step>(1);
  const [animal, setAnimal] = useState<AnimalType>(null);
  
  // Service selections
  const [selectedServices, setSelectedServices] = useState<Set<string>>(new Set());
  const [hotelNights, setHotelNights] = useState<number>(1);
  const [surgeryNote, setSurgeryNote] = useState<string>("");
  
  // Derived state
  const [assignedStaff, setAssignedStaff] = useState<string>("");
  
  // Timer state
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [initialTime, setInitialTime] = useState<number>(0);

  // Initialize service screen
  const handleAnimalSelect = (type: AnimalType) => {
    setAnimal(type);
    setSelectedServices(new Set());
    setHotelNights(1);
  };

  const handleServiceToggle = (id: string) => {
    const newSelected = new Set(selectedServices);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedServices(newSelected);
  };

  const isServiceDisabled = (serviceId: string) => {
    if (!animal) return true;
    const s = services.find(x => x.id === serviceId);
    if (!s) return true;
    return !s.availableFor.includes(animal);
  };

  const calculateTotalMinutes = () => {
    let total = 0;
    selectedServices.forEach(id => {
      const s = services.find(x => x.id === id);
      if (s) total += s.durationMins;
    });
    return total;
  };

  const calculateSubtotal = () => {
    let total = 0;
    selectedServices.forEach(id => {
      const s = services.find(x => x.id === id);
      if (s) {
        if (s.isPerNight) {
          total += s.price * hotelNights;
        } else {
          total += s.price;
        }
      }
    });
    return total;
  };

  const startService = () => {
    setStep("2b");
  };

  const confirmStaff = (name: string) => {
    const totalMins = calculateTotalMinutes();
    const simulatedSeconds = totalMins * 3;
    const timeToRun = Math.max(simulatedSeconds, 5);
    setInitialTime(timeToRun);
    setTimeLeft(timeToRun);
    setAssignedStaff(name);
    setStep(3);
  };

  // Timer Effect
  useEffect(() => {
    if (step === 3 && timeLeft > 0) {
      const timerId = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerId);
            setStep(4);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timerId);
    }
    return undefined;
  }, [step, timeLeft]);

  const resetAll = () => {
    setAnimal(null);
    setSelectedServices(new Set());
    setHotelNights(1);
    setSurgeryNote("");
    setStep(1);
  };

  // Shared bill details component
  const BillDetails = () => {
    const subtotal = calculateSubtotal();
    const tax = subtotal * taxRate;
    const total = subtotal + tax;
    const dateStr = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeStyle: 'short' }).format(new Date());

    return (
      <div className="bg-white rounded-2xl shadow-sm border p-8 w-full max-w-lg mx-auto text-left">
        <div className="text-center mb-8 border-b pb-8">
          <h2 className="text-2xl font-bold text-foreground">Invoice</h2>
          <p className="text-muted-foreground mt-2">{dateStr}</p>
        </div>
        
        <div className="space-y-4 mb-8">
          {Array.from(selectedServices).map(id => {
            const s = services.find(x => x.id === id)!;
            const itemPrice = s.isPerNight ? s.price * hotelNights : s.price;
            return (
              <div key={id} className="flex justify-between items-start text-lg gap-4">
                <span className="text-muted-foreground">
                  {s.name} {s.isPerNight && `(x${hotelNights} nights)`}
                  {s.isSurgery && surgeryNote && (
                    <span className="block text-sm text-muted-foreground/70 mt-0.5 italic">"{surgeryNote}"</span>
                  )}
                </span>
                <span className="font-medium shrink-0">{formatPrice(itemPrice)}</span>
              </div>
            );
          })}
        </div>

        <div className="border-t pt-4 space-y-3">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Tax (11%)</span>
            <span>{formatPrice(tax)}</span>
          </div>
          <div className="flex justify-between text-2xl font-bold mt-4 pt-4 border-t">
            <span>Total</span>
            <span className="text-primary">{formatPrice(total)}</span>
          </div>
        </div>
      </div>
    );
  };

  const CashierLoginScreen = () => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPw, setShowPw] = useState(false);
    const [error, setError] = useState("");
    const [shaking, setShaking] = useState(false);

    const handleLogin = (e: React.FormEvent) => {
      e.preventDefault();
      if (username === cashierCreds.username && password === cashierCreds.password) {
        setError("");
        setStep("cashier");
      } else {
        setError("Incorrect username or password.");
        setShaking(true);
        setTimeout(() => setShaking(false), 500);
      }
    };

    return (
      <div className="flex flex-col items-center justify-center w-full h-full bg-gradient-to-br from-gray-50 to-gray-100 px-4">
        <motion.div
          animate={shaking ? { x: [0, -8, 8, -8, 8, 0] } : { x: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm"
        >
          <div className="bg-white rounded-2xl shadow-lg border p-8">
            <div className="flex flex-col items-center mb-8">
              <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                <Lock className="w-7 h-7 text-primary" />
              </div>
              <h1 className="text-2xl font-bold">Cashier Login</h1>
              <p className="text-sm text-muted-foreground mt-1">Enter your credentials to continue</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-sm font-medium block mb-1.5">Username</label>
                <input
                  type="text"
                  autoFocus
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPw ? "text" : "password"}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full border rounded-xl px-4 py-2.5 pr-11 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="text-sm text-red-500 font-medium flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full bg-primary text-white py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors mt-2"
              >
                <LogIn className="w-4 h-4" /> Sign In
              </button>
            </form>
          </div>
        </motion.div>

        <button
          onClick={() => setStep(1)}
          className="mt-6 text-sm text-muted-foreground hover:text-foreground flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to home
        </button>
      </div>
    );
  };

  const CashierPanel = () => {
    const [tab, setTab] = useState<"reports" | "master-service" | "master-value">("reports");
    const [period, setPeriod] = useState<"daily" | "weekly" | "monthly">("daily");
    const [editPrices, setEditPrices] = useState<Record<string, string>>(() => {
      const init: Record<string, string> = {};
      services.forEach(s => { init[s.id] = String(s.price); });
      return init;
    });
    const [editTax, setEditTax] = useState<string>((taxRate * 100).toFixed(1));
    const [editUsername, setEditUsername] = useState<string>(cashierCreds.username);
    const [editPassword, setEditPassword] = useState<string>(cashierCreds.password);
    const [showPassword, setShowPassword] = useState(false);
    const [priceSaved, setPriceSaved] = useState(false);
    const [valueSaved, setValueSaved] = useState(false);

    const now = new Date();
    const todayStr = now.toISOString().split("T")[0];
    const weekStart = new Date(now); weekStart.setDate(now.getDate() - now.getDay());
    const monthStr = todayStr.substring(0, 7);

    const filtered = transactions.filter(tx => {
      const d = new Date(tx.timestamp);
      if (period === "daily") return tx.timestamp.startsWith(todayStr);
      if (period === "weekly") return d >= weekStart;
      return tx.timestamp.startsWith(monthStr);
    });

    const totalProfit = filtered.reduce((s, tx) => s + tx.total, 0);
    const totalSubtotal = filtered.reduce((s, tx) => s + tx.subtotal, 0);
    const totalTax = filtered.reduce((s, tx) => s + tx.tax, 0);

    const serviceCount: Record<string, { name: string; count: number; revenue: number }> = {};
    filtered.forEach(tx => {
      tx.services.forEach(s => {
        if (!serviceCount[s.id]) serviceCount[s.id] = { name: s.name, count: 0, revenue: 0 };
        serviceCount[s.id].count += s.quantity;
        serviceCount[s.id].revenue += s.price * s.quantity;
      });
    });
    const topServices = Object.values(serviceCount).sort((a, b) => b.count - a.count);

    const staffCount: Record<string, { name: string; count: number; revenue: number }> = {};
    filtered.forEach(tx => {
      const name = tx.assignedStaff || "Unknown";
      if (!staffCount[name]) staffCount[name] = { name, count: 0, revenue: 0 };
      staffCount[name].count += 1;
      staffCount[name].revenue += tx.total;
    });
    const topStaff = Object.values(staffCount).sort((a, b) => b.count - a.count);
    const periodLabel = period === "daily" ? "Today" : period === "weekly" ? "This Week" : "This Month";

    const saveServicePrices = () => {
      const updated = services.map(s => ({
        ...s,
        price: parseFloat(editPrices[s.id] ?? String(s.price)) || s.price,
      }));
      setServices(updated);
      localStorage.setItem("pawscare_services", JSON.stringify(updated));
      setPriceSaved(true);
      setTimeout(() => setPriceSaved(false), 2000);
    };

    const saveMasterValue = () => {
      const newTaxFloat = parseFloat(editTax) / 100;
      if (!isNaN(newTaxFloat) && newTaxFloat >= 0) {
        setTaxRate(newTaxFloat);
        localStorage.setItem("pawscare_tax_rate", String(newTaxFloat));
      }
      const newCreds = { username: editUsername.trim() || cashierCreds.username, password: editPassword || cashierCreds.password };
      setCashierCreds(newCreds);
      localStorage.setItem("pawscare_cashier_creds", JSON.stringify(newCreds));
      setValueSaved(true);
      setTimeout(() => setValueSaved(false), 2000);
    };

    const TABS = [
      { id: "reports", label: "Reports", icon: BarChart3 },
      { id: "master-service", label: "Master Service", icon: Wrench },
      { id: "master-value", label: "Master Value", icon: Settings },
    ] as const;

    return (
      <div className="w-full h-full bg-background absolute inset-0 z-50 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-8 py-5 border-b bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
              <Receipt className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Cashier Dashboard</h1>
              <p className="text-sm text-muted-foreground">Operator view</p>
            </div>
          </div>
          <button
            onClick={() => setStep(1)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border hover:bg-gray-50 text-sm font-medium transition-colors"
          >
            <X className="w-4 h-4" /> Close
          </button>
        </div>

        {/* Tab bar */}
        <div className="px-8 bg-white border-b shrink-0">
          <div className="flex">
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-5 py-4 text-sm font-semibold border-b-2 transition-all ${tab === t.id ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
              >
                <t.icon className="w-4 h-4" />
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Reports tab */}
        {tab === "reports" && (
          <div className="flex-1 overflow-y-auto flex flex-col">
            <div className="px-8 pt-6 shrink-0">
              <div className="inline-flex bg-gray-100 p-1 rounded-xl gap-1">
                {(["daily","weekly","monthly"] as const).map(p => (
                  <button
                    key={p}
                    onClick={() => setPeriod(p)}
                    className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${period === p ? "bg-white shadow text-primary" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    {p === "daily" ? "Daily" : p === "weekly" ? "Weekly" : "Monthly"}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-8 py-6 space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Visitors", value: filtered.length, icon: Users, color: "bg-blue-50 text-blue-600" },
                  { label: "Completed", value: filtered.length, icon: CheckCircle2, color: "bg-green-50 text-green-600" },
                  { label: "Revenue", value: formatPrice(totalSubtotal), icon: TrendingUp, color: "bg-primary/5 text-primary" },
                  { label: "Total (incl. tax)", value: formatPrice(totalProfit), icon: DollarSign, color: "bg-amber-50 text-amber-600" },
                ].map(card => (
                  <div key={card.label} className="bg-white rounded-2xl border p-5 flex flex-col gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.color}`}>
                      <card.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{card.value}</div>
                      <div className="text-sm text-muted-foreground">{card.label} — {periodLabel}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl border p-6">
                <h3 className="font-semibold text-lg mb-4 flex items-center gap-2"><CalendarDays className="w-5 h-5 text-primary" /> Profit Breakdown — {periodLabel}</h3>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="text-xl font-bold">{formatPrice(totalSubtotal)}</div>
                    <div className="text-sm text-muted-foreground mt-1">Subtotal</div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <div className="text-xl font-bold">{formatPrice(totalTax)}</div>
                    <div className="text-sm text-muted-foreground mt-1">Tax ({(taxRate * 100).toFixed(1)}%)</div>
                  </div>
                  <div className="bg-primary/5 rounded-xl p-4 border border-primary/20">
                    <div className="text-xl font-bold text-primary">{formatPrice(totalProfit)}</div>
                    <div className="text-sm text-muted-foreground mt-1">Net Total</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border p-6">
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2"><Wrench className="w-5 h-5 text-primary" /> Services Picked</h3>
                  {topServices.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No data for this period.</p>
                  ) : (
                    <div className="space-y-3">
                      {topServices.map(s => (
                        <div key={s.name} className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">{s.name}</div>
                            <div className="text-sm text-muted-foreground">{s.count}× picked</div>
                          </div>
                          <div className="font-semibold text-primary">{formatPrice(s.revenue)}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="bg-white rounded-2xl border p-6">
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2"><Users className="w-5 h-5 text-primary" /> Doctor / Groomer Picked</h3>
                  {topStaff.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No data for this period.</p>
                  ) : (
                    <div className="space-y-3">
                      {topStaff.map(s => (
                        <div key={s.name} className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">{s.name}</div>
                            <div className="text-sm text-muted-foreground">{s.count} visit{s.count !== 1 ? "s" : ""}</div>
                          </div>
                          <div className="font-semibold text-primary">{formatPrice(s.revenue)}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl border overflow-hidden">
                <div className="px-6 py-4 border-b">
                  <h3 className="font-semibold text-lg flex items-center gap-2"><BarChart3 className="w-5 h-5 text-primary" /> Transaction Log — {periodLabel}</h3>
                </div>
                {filtered.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">No transactions in this period.</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-gray-50 text-muted-foreground border-b">
                        <tr>
                          <th className="px-5 py-3 font-medium">Time</th>
                          <th className="px-5 py-3 font-medium">Animal</th>
                          <th className="px-5 py-3 font-medium">Services</th>
                          <th className="px-5 py-3 font-medium">Staff</th>
                          <th className="px-5 py-3 font-medium">Payment</th>
                          <th className="px-5 py-3 font-medium text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {[...filtered].reverse().map(tx => (
                          <tr key={tx.id} className="hover:bg-gray-50/50">
                            <td className="px-5 py-3 text-muted-foreground whitespace-nowrap">
                              {new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(tx.timestamp))}
                            </td>
                            <td className="px-5 py-3">{tx.animalType || "—"}</td>
                            <td className="px-5 py-3">
                              <div className="flex flex-wrap gap-1">
                                {tx.services.map(s => (
                                  <span key={s.id} className="bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full font-medium">
                                    {s.quantity > 1 ? `${s.quantity}× ` : ""}{s.name}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="px-5 py-3 whitespace-nowrap">{tx.assignedStaff || "—"}</td>
                            <td className="px-5 py-3">
                              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${tx.paymentMethod === "online" ? "bg-blue-100 text-blue-700" : "bg-yellow-100 text-yellow-700"}`}>
                                {tx.paymentMethod === "online" ? "Online" : "Cashier"}
                              </span>
                            </td>
                            <td className="px-5 py-3 text-right font-semibold">{formatPrice(tx.total)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Master Service tab */}
        {tab === "master-service" && (
          <div className="flex-1 overflow-y-auto px-8 py-6">
            <div className="max-w-2xl mx-auto">
              <div className="bg-white rounded-2xl border overflow-hidden">
                <div className="px-6 py-4 border-b flex items-center justify-between">
                  <h3 className="font-semibold text-lg flex items-center gap-2">
                    <Wrench className="w-5 h-5 text-primary" /> Service Prices
                  </h3>
                  <button
                    onClick={saveServicePrices}
                    className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all ${priceSaved ? "bg-green-500 text-white" : "bg-primary text-white hover:bg-primary/90"}`}
                  >
                    {priceSaved ? <><CheckCircle2 className="w-4 h-4" /> Saved!</> : "Save Prices"}
                  </button>
                </div>
                <div className="divide-y">
                  {services.map(s => (
                    <div key={s.id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50/50">
                      <div className="flex-1 min-w-0 mr-4">
                        <div className="font-medium truncate">{s.name}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {s.availableFor.join(", ")} {s.isPerNight ? "· per night" : ""}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-sm text-muted-foreground">{currency.symbol}</span>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={editPrices[s.id] ?? String(s.price)}
                          onChange={e => setEditPrices(prev => ({ ...prev, [s.id]: e.target.value }))}
                          className="w-28 border rounded-lg px-3 py-1.5 text-sm text-right focus:outline-none focus:ring-2 focus:ring-primary/40"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Master Value tab */}
        {tab === "master-value" && (
          <div className="flex-1 overflow-y-auto px-8 py-6">
            <div className="max-w-lg mx-auto space-y-6">
              {/* Tax rate */}
              <div className="bg-white rounded-2xl border p-6">
                <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-primary" /> Tax Rate
                </h3>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={editTax}
                    onChange={e => setEditTax(e.target.value)}
                    className="w-32 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                  <span className="text-sm text-muted-foreground font-medium">% per transaction</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">Current active rate: {(taxRate * 100).toFixed(1)}%</p>
              </div>

              {/* Cashier credentials */}
              <div className="bg-white rounded-2xl border p-6">
                <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-primary" /> Cashier Login Credentials
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground block mb-1">Username</label>
                    <input
                      type="text"
                      value={editUsername}
                      onChange={e => setEditUsername(e.target.value)}
                      className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground block mb-1">Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={editPassword}
                        onChange={e => setEditPassword(e.target.value)}
                        className="w-full border rounded-lg px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(v => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={saveMasterValue}
                className={`w-full py-3 rounded-xl text-sm font-semibold transition-all ${valueSaved ? "bg-green-500 text-white" : "bg-primary text-white hover:bg-primary/90"}`}
              >
                {valueSaved ? "✓ Settings Saved!" : "Save Settings"}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const AdminPanel = () => {
    const [editingService, setEditingService] = useState<ServiceItem | null>(null);
    const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);

    const handleStaffSave = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!editingStaff) return;
      const isNew = !staff.find(s => s.id === editingStaff.id);
      const newStaff = isNew
        ? [...staff, editingStaff]
        : staff.map(s => s.id === editingStaff.id ? editingStaff : s);
      saveStaff(newStaff);
      setEditingStaff(null);
    };
    
    // Reports data
    const today = new Date().toISOString().split('T')[0];
    const thisMonth = today.substring(0, 7);
    
    const todayIncome = transactions
      .filter(tx => tx.timestamp.startsWith(today))
      .reduce((sum, tx) => sum + tx.total, 0);
      
    const monthIncome = transactions
      .filter(tx => tx.timestamp.startsWith(thisMonth))
      .reduce((sum, tx) => sum + tx.total, 0);
      
    const totalTransactions = transactions.length;
    const totalServicesRendered = transactions.reduce((sum, tx) => sum + tx.services.length, 0);

    const serviceBreakdown = services.map(s => {
      let timesUsed = 0;
      let revenue = 0;
      transactions.forEach(tx => {
        const item = tx.services.find(ts => ts.id === s.id);
        if (item) {
          timesUsed += item.quantity;
          revenue += item.price * item.quantity;
        }
      });
      return { name: s.name, timesUsed, revenue };
    }).sort((a, b) => b.timesUsed - a.timesUsed);

    const handleServiceSave = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (!editingService) return;
      const isNew = !services.find(s => s.id === editingService.id);
      
      let newServices;
      if (isNew) {
        newServices = [...services, editingService];
      } else {
        newServices = services.map(s => s.id === editingService.id ? editingService : s);
      }
      saveServices(newServices);
      setEditingService(null);
    };

    return (
      <div className="w-full max-w-6xl mx-auto h-full flex flex-col pt-4">
        <div className="flex items-center justify-between mb-8 pb-6 border-b">
          <button 
            data-testid="button-admin-back"
            onClick={() => setStep(1)}
            className="flex items-center text-muted-foreground hover:text-foreground transition-colors p-2 -ml-2 rounded-lg hover:bg-gray-100"
          >
            <ArrowLeft className="w-6 h-6 mr-2" />
            <span className="text-lg font-medium">Back to Kiosk</span>
          </button>
          <div className="flex items-center text-foreground font-semibold text-xl">
            <Settings className="w-6 h-6 mr-2 text-primary" />
            Admin Panel
          </div>
        </div>

        <Tabs defaultValue="services" className="flex-1 flex flex-col">
          <TabsList className="grid w-full max-w-xl grid-cols-4 mb-8">
            <TabsTrigger value="services" data-testid="tab-services"><Wrench className="w-4 h-4 mr-1" />Services</TabsTrigger>
            <TabsTrigger value="staff" data-testid="tab-staff"><Users className="w-4 h-4 mr-1" />Staff</TabsTrigger>
            <TabsTrigger value="currency" data-testid="tab-currency"><DollarSign className="w-4 h-4 mr-1" />Currency</TabsTrigger>
            <TabsTrigger value="reports" data-testid="tab-reports"><BarChart3 className="w-4 h-4 mr-1" />Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="services" className="flex-1 overflow-auto">
            {!editingService ? (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-bold">Manage Services</h3>
                  <button 
                    data-testid="button-add-service"
                    onClick={() => setEditingService({
                      id: `srv-${Date.now()}`,
                      name: "",
                      price: 0,
                      durationMins: 30,
                      availableFor: ["Mammals", "Birds", "Reptilians"],
                      isPerNight: false,
                      isSurgery: false
                    })}
                    className="bg-primary text-white px-4 py-2 rounded-lg flex items-center hover:bg-primary/90 transition-colors"
                  >
                    <Plus className="w-4 h-4 mr-2" /> Add New Service
                  </button>
                </div>

                <div className="bg-white rounded-xl border overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 text-muted-foreground border-b">
                      <tr>
                        <th className="p-4 font-medium">Name</th>
                        <th className="p-4 font-medium">Price</th>
                        <th className="p-4 font-medium">Duration</th>
                        <th className="p-4 font-medium">Availability</th>
                        <th className="p-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {services.map(s => (
                        <tr key={s.id} className="hover:bg-gray-50/50">
                          <td className="p-4 font-medium">
                            {s.name}
                            {s.isPerNight && <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Per Night</span>}
                            {s.isSurgery && <span className="ml-2 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">Surgery</span>}
                          </td>
                          <td className="p-4">{formatPrice(s.price)}</td>
                          <td className="p-4">{s.durationMins > 0 ? `${s.durationMins}m` : '-'}</td>
                          <td className="p-4 flex gap-1 flex-wrap">
                            {s.availableFor.map(a => (
                              <span key={a} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">{a}</span>
                            ))}
                          </td>
                          <td className="p-4 text-right">
                            <button 
                              data-testid={`button-edit-${s.id}`}
                              onClick={() => setEditingService({...s})}
                              className="text-muted-foreground hover:text-primary p-2"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button 
                              data-testid={`button-delete-${s.id}`}
                              onClick={() => {
                                if (confirm(`Are you sure you want to delete ${s.name}?`)) {
                                  saveServices(services.filter(x => x.id !== s.id));
                                }
                              }}
                              className="text-muted-foreground hover:text-red-500 p-2 ml-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {services.length === 0 && <div className="p-8 text-center text-muted-foreground">No services found.</div>}
                </div>
              </div>
            ) : (
              <div className="bg-white p-6 rounded-xl border max-w-2xl mx-auto shadow-sm">
                <h3 className="text-xl font-bold mb-6">{services.find(s => s.id === editingService.id) ? "Edit Service" : "New Service"}</h3>
                <form onSubmit={handleServiceSave} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium mb-2">Service Name</label>
                      <input 
                        type="text" 
                        required
                        data-testid="input-service-name"
                        value={editingService.name}
                        onChange={e => setEditingService({...editingService, name: e.target.value})}
                        className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-primary" 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Price</label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-muted-foreground">{currency.symbol}</span>
                        <input 
                          type="number" 
                          required min="0" step="0.01"
                          data-testid="input-service-price"
                          value={editingService.price}
                          onChange={e => setEditingService({...editingService, price: parseFloat(e.target.value) || 0})}
                          className="w-full border rounded-lg pl-8 pr-3 py-2 focus:outline-none focus:border-primary" 
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Duration (minutes)</label>
                      <input 
                        type="number" 
                        required min="0"
                        data-testid="input-service-duration"
                        value={editingService.durationMins}
                        onChange={e => setEditingService({...editingService, durationMins: parseInt(e.target.value) || 0})}
                        className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-primary" 
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-3">Available For</label>
                    <div className="flex gap-4">
                      {["Mammals", "Birds", "Reptilians"].map((type) => {
                        const t = type as "Mammals" | "Birds" | "Reptilians";
                        const isChecked = editingService.availableFor.includes(t);
                        return (
                          <label key={type} className="flex items-center gap-2 cursor-pointer">
                            <input 
                              type="checkbox"
                              data-testid={`checkbox-available-${type}`}
                              checked={isChecked}
                              onChange={(e) => {
                                let newArr = [...editingService.availableFor];
                                if (e.target.checked) newArr.push(t);
                                else newArr = newArr.filter(x => x !== t);
                                setEditingService({...editingService, availableFor: newArr});
                              }}
                              className="w-4 h-4 text-primary rounded focus:ring-primary"
                            />
                            {type}
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex gap-6 border-t pt-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox"
                        data-testid="checkbox-is-per-night"
                        checked={editingService.isPerNight}
                        onChange={(e) => setEditingService({...editingService, isPerNight: e.target.checked})}
                        className="w-4 h-4 text-primary rounded focus:ring-primary"
                      />
                      Is per-night service?
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox"
                        data-testid="checkbox-is-surgery"
                        checked={editingService.isSurgery}
                        onChange={(e) => setEditingService({...editingService, isSurgery: e.target.checked})}
                        className="w-4 h-4 text-primary rounded focus:ring-primary"
                      />
                      Is surgery type? (requires note)
                    </label>
                  </div>

                  <div className="flex justify-end gap-3 border-t pt-6">
                    <button 
                      type="button"
                      data-testid="button-service-cancel"
                      onClick={() => setEditingService(null)}
                      className="px-4 py-2 border rounded-lg hover:bg-gray-50 font-medium"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      data-testid="button-service-save"
                      className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 font-medium"
                    >
                      Save Service
                    </button>
                  </div>
                </form>
              </div>
            )}
          </TabsContent>

          <TabsContent value="staff" className="flex-1 overflow-auto">
            {!editingStaff ? (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-bold">Manage Staff</h3>
                  <button
                    data-testid="button-add-staff"
                    onClick={() => setEditingStaff({ id: `staff-${Date.now()}`, name: "", role: "Doctor", available: true })}
                    className="bg-primary text-white px-4 py-2 rounded-lg flex items-center hover:bg-primary/90 transition-colors"
                  >
                    <Plus className="w-4 h-4 mr-2" /> Add Staff Member
                  </button>
                </div>
                <div className="bg-white rounded-xl border overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 text-muted-foreground border-b">
                      <tr>
                        <th className="p-4 font-medium">Name</th>
                        <th className="p-4 font-medium">Role</th>
                        <th className="p-4 font-medium">Status</th>
                        <th className="p-4 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {staff.map(s => (
                        <tr key={s.id} className="hover:bg-gray-50/50">
                          <td className="p-4 font-medium">{s.name}</td>
                          <td className="p-4">
                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${s.role === "Doctor" ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"}`}>
                              {s.role}
                            </span>
                          </td>
                          <td className="p-4">
                            <button
                              data-testid={`button-toggle-staff-${s.id}`}
                              onClick={() => saveStaff(staff.map(x => x.id === s.id ? { ...x, available: !x.available } : x))}
                              className={`text-xs px-3 py-1 rounded-full font-medium border transition-colors ${s.available ? "bg-green-50 text-green-700 border-green-200 hover:bg-green-100" : "bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200"}`}
                            >
                              {s.available ? "Available" : "Unavailable"}
                            </button>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              data-testid={`button-edit-staff-${s.id}`}
                              onClick={() => setEditingStaff({ ...s })}
                              className="text-muted-foreground hover:text-primary p-2"
                            ><Pencil className="w-4 h-4" /></button>
                            <button
                              data-testid={`button-delete-staff-${s.id}`}
                              onClick={() => { if (confirm(`Remove ${s.name}?`)) saveStaff(staff.filter(x => x.id !== s.id)); }}
                              className="text-muted-foreground hover:text-red-500 p-2 ml-1"
                            ><Trash2 className="w-4 h-4" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {staff.length === 0 && <div className="p-8 text-center text-muted-foreground">No staff found.</div>}
                </div>
              </div>
            ) : (
              <div className="bg-white p-6 rounded-xl border max-w-lg mx-auto shadow-sm">
                <h3 className="text-xl font-bold mb-6">{staff.find(s => s.id === editingStaff.id) ? "Edit Staff Member" : "New Staff Member"}</h3>
                <form onSubmit={handleStaffSave} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Full Name</label>
                    <input
                      type="text" required
                      data-testid="input-staff-name"
                      value={editingStaff.name}
                      onChange={e => setEditingStaff({ ...editingStaff, name: e.target.value })}
                      placeholder="e.g. Dr. Jane Smith"
                      className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Role</label>
                    <div className="flex gap-4">
                      {(["Doctor", "Groomer"] as const).map(role => (
                        <label key={role} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="role"
                            data-testid={`radio-role-${role}`}
                            checked={editingStaff.role === role}
                            onChange={() => setEditingStaff({ ...editingStaff, role })}
                            className="text-primary"
                          />
                          {role}
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 border-t pt-6">
                    <button type="button" data-testid="button-staff-cancel" onClick={() => setEditingStaff(null)} className="px-4 py-2 border rounded-lg hover:bg-gray-50 font-medium">Cancel</button>
                    <button type="submit" data-testid="button-staff-save" className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 font-medium">Save</button>
                  </div>
                </form>
              </div>
            )}
          </TabsContent>

          <TabsContent value="currency" className="flex-1">
            <div className="bg-white p-8 rounded-xl border max-w-2xl mx-auto shadow-sm">
              <h3 className="text-2xl font-bold mb-6">Select Currency</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                {CURRENCIES.map(c => (
                  <button
                    key={c.code}
                    data-testid={`button-currency-${c.code}`}
                    onClick={() => saveCurrency(c.code)}
                    className={`p-4 rounded-xl border-2 text-left flex justify-between items-center transition-all ${
                      currency.code === c.code ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-lg">{c.name}</div>
                      <div className="text-sm text-muted-foreground">{c.code}</div>
                    </div>
                    <div className="text-2xl font-medium text-muted-foreground w-12 h-12 flex items-center justify-center bg-white rounded-full shadow-sm">
                      {c.symbol}
                    </div>
                  </button>
                ))}
              </div>
              
              <div className="bg-gray-50 p-6 rounded-xl border text-center">
                <div className="text-sm text-muted-foreground mb-2 uppercase tracking-wider font-semibold">Price Preview</div>
                <div className="text-4xl font-bold text-primary">
                  {formatPrice(1250.50)}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="reports" className="flex-1 overflow-auto pb-12">
            {transactions.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-xl border">
                <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-medium text-gray-500">No transactions yet</h3>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white p-6 rounded-xl border shadow-sm">
                    <div className="text-sm text-muted-foreground mb-1">Today's Income</div>
                    <div className="text-3xl font-bold">{formatPrice(todayIncome)}</div>
                  </div>
                  <div className="bg-white p-6 rounded-xl border shadow-sm">
                    <div className="text-sm text-muted-foreground mb-1">Monthly Income</div>
                    <div className="text-3xl font-bold">{formatPrice(monthIncome)}</div>
                  </div>
                  <div className="bg-white p-6 rounded-xl border shadow-sm">
                    <div className="text-sm text-muted-foreground mb-1">Total Transactions</div>
                    <div className="text-3xl font-bold">{totalTransactions}</div>
                  </div>
                  <div className="bg-white p-6 rounded-xl border shadow-sm">
                    <div className="text-sm text-muted-foreground mb-1">Services Rendered</div>
                    <div className="text-3xl font-bold">{totalServicesRendered}</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-1 bg-white rounded-xl border shadow-sm overflow-hidden">
                    <div className="p-5 border-b font-bold bg-gray-50">Service Breakdown</div>
                    <div className="divide-y">
                      {serviceBreakdown.filter(s => s.timesUsed > 0).map((s, i) => (
                        <div key={i} className="p-4 flex justify-between items-center">
                          <div>
                            <div className="font-medium">{s.name}</div>
                            <div className="text-sm text-muted-foreground">{s.timesUsed} times used</div>
                          </div>
                          <div className="font-bold">{formatPrice(s.revenue)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="lg:col-span-2 bg-white rounded-xl border shadow-sm overflow-hidden">
                    <div className="p-5 border-b font-bold bg-gray-50">Recent Transactions</div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="text-muted-foreground border-b">
                          <tr>
                            <th className="p-4 font-medium">Date</th>
                            <th className="p-4 font-medium">Services</th>
                            <th className="p-4 font-medium">Payment</th>
                            <th className="p-4 font-medium text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {transactions.slice(-10).reverse().map(tx => (
                            <tr key={tx.id}>
                              <td className="p-4 whitespace-nowrap text-muted-foreground">
                                {new Date(tx.timestamp).toLocaleString(undefined, {
                                  month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'
                                })}
                              </td>
                              <td className="p-4">
                                <div className="flex flex-wrap gap-1">
                                  {tx.services.map((s, i) => (
                                    <span key={i} className="bg-gray-100 px-2 py-0.5 rounded text-xs">
                                      {s.quantity > 1 ? `${s.quantity}x ` : ''}{s.name}
                                    </span>
                                  ))}
                                </div>
                              </td>
                              <td className="p-4">
                                <span className={`px-2 py-1 rounded text-xs font-medium ${
                                  tx.paymentMethod === 'online' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                                }`}>
                                  {tx.paymentMethod}
                                </span>
                              </td>
                              <td className="p-4 text-right font-bold">
                                {formatPrice(tx.total, CURRENCIES.find(c => c.code === tx.currency))}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                <div className="pt-8 border-t flex justify-end">
                  <button
                    data-testid="button-clear-data"
                    onClick={() => {
                      if (confirm("Are you sure you want to delete ALL transaction history? This cannot be undone.")) {
                        clearAllData();
                      }
                    }}
                    className="flex items-center text-red-500 hover:text-red-700 hover:bg-red-50 px-4 py-2 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4 mr-2" /> Clear All Data
                  </button>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 flex flex-col items-center p-6 sm:p-12 font-sans relative overflow-y-auto">
      <div className="w-full flex flex-col items-center justify-center min-h-[calc(100vh-3rem)]">
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-5xl flex flex-col items-center text-center"
          >
            <div className="mb-12">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Dog className="w-10 h-10 text-primary" />
              </div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">Welcome to Paws & Care</h1>
              <p className="text-xl text-muted-foreground">Please select your pet type to begin</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-4xl">
              {[
                { type: "Mammals" as AnimalType, icon: Dog, desc: "Dogs, Cats, Rabbits..." },
                { type: "Birds" as AnimalType, icon: Bird, desc: "Parrots, Canaries, Finches..." },
                { type: "Reptilians" as AnimalType, icon: Snail, desc: "Turtles, Lizards, Snakes..." },
              ].map((item) => (
                <button
                  key={item.type}
                  data-testid={`button-animal-${item.type}`}
                  onClick={() => handleAnimalSelect(item.type)}
                  className={`relative overflow-hidden group flex flex-col items-center p-8 rounded-3xl border-2 transition-all duration-300
                    ${animal === item.type 
                      ? 'border-primary bg-primary/5 shadow-md shadow-primary/10' 
                      : 'border-border bg-white hover:border-primary/50 hover:bg-gray-50'}`}
                >
                  <item.icon className={`w-16 h-16 mb-4 transition-colors ${animal === item.type ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'}`} />
                  <span className={`text-2xl font-semibold mb-2 ${animal === item.type ? 'text-primary' : ''}`}>{item.type}</span>
                  <span className="text-sm text-muted-foreground">{item.desc}</span>
                  {animal === item.type && (
                    <div className="absolute top-4 right-4">
                      <CheckCircle2 className="w-6 h-6 text-primary" />
                    </div>
                  )}
                </button>
              ))}
            </div>

            <div className="mt-16 h-20 relative w-full flex justify-center">
              {animal && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  data-testid="button-continue-step1"
                  onClick={() => setStep(2)}
                  className="bg-primary hover:bg-primary/90 text-white px-12 py-4 rounded-full text-xl font-medium transition-all shadow-lg hover:shadow-xl active:scale-95"
                >
                  Continue
                </motion.button>
              )}
            </div>
            
            {/* Cashier button bottom left */}
            <button
              data-testid="button-open-cashier"
              onClick={() => setStep("cashier-login")}
              className="absolute bottom-6 left-6 flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-500 hover:text-primary hover:bg-primary/5 rounded-xl border border-transparent hover:border-primary/20 transition-all z-50"
              title="Cashier Dashboard"
            >
              <Receipt className="w-5 h-5" />
              <span>Cashier</span>
            </button>

            {/* Admin button bottom right */}
            <button
              data-testid="button-open-admin"
              onClick={() => setStep("admin")}
              className="absolute bottom-6 right-6 p-3 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors z-50"
              title="Admin Panel"
            >
              <Settings className="w-6 h-6" />
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full max-w-6xl flex flex-col h-full max-h-[90vh]"
          >
            <div className="flex items-center justify-between mb-8 pb-6 border-b">
              <button 
                data-testid="button-back"
                onClick={() => setStep(1)}
                className="flex items-center text-muted-foreground hover:text-foreground transition-colors p-2 -ml-2 rounded-lg hover:bg-gray-100"
              >
                <ArrowLeft className="w-6 h-6 mr-2" />
                <span className="text-lg font-medium">Back</span>
              </button>
              <div className="flex items-center bg-primary/10 px-6 py-2 rounded-full">
                <span className="text-primary font-semibold text-lg">{animal} selected</span>
              </div>
            </div>

            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold mb-3">Select Services</h2>
              <p className="text-muted-foreground text-lg">Choose one or more services for your pet.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 overflow-y-auto pr-4 pb-4">
              {services.map((service) => {
                const disabled = isServiceDisabled(service.id);
                const selected = selectedServices.has(service.id);
                
                return (
                  <div key={service.id} className="relative flex flex-col">
                    <button
                      data-testid={`button-service-${service.id}`}
                      disabled={disabled}
                      onClick={() => handleServiceToggle(service.id)}
                      className={`w-full text-left p-6 rounded-2xl border-2 transition-all duration-200 flex flex-col h-full relative z-10
                        ${disabled ? 'opacity-50 border-gray-100 bg-gray-50 cursor-not-allowed grayscale' : 
                          selected ? 'border-primary bg-primary/5' : 'border-border bg-white hover:border-primary/30'}
                      `}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <h3 className={`text-xl font-bold pr-2 ${selected ? 'text-primary' : 'text-foreground'}`}>
                          {service.name}
                        </h3>
                        <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 shrink-0
                          ${selected ? 'border-primary bg-primary text-white' : 'border-gray-300'}`}>
                          {selected && <CheckCircle2 className="w-5 h-5" />}
                        </div>
                      </div>
                      
                      <div className="mt-auto space-y-2">
                        <div className="flex items-center text-2xl font-semibold">
                          {formatPrice(service.price)}
                          {service.isPerNight && <span className="text-base text-muted-foreground ml-1">/ night</span>}
                        </div>
                        {service.durationMins > 0 && (
                          <div className="flex items-center text-muted-foreground">
                            <Clock className="w-4 h-4 mr-2" />
                            {service.durationMins} min
                          </div>
                        )}
                      </div>
                    </button>
                    
                    {disabled && (
                      <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
                         <div className="bg-foreground/80 text-white text-sm font-medium px-4 py-2 rounded-full shadow-md backdrop-blur-sm">
                           Not available for {animal?.toLowerCase()}
                         </div>
                      </div>
                    )}

                    {selected && service.isSurgery && (
                      <div className="mt-3 p-4 bg-white border border-primary/20 rounded-xl shadow-sm z-10 relative">
                        <label htmlFor={`surgery-note-${service.id}`} className="block font-medium text-foreground mb-2">
                          Describe the surgery needed
                        </label>
                        <textarea
                          id={`surgery-note-${service.id}`}
                          data-testid="input-surgery-note"
                          value={surgeryNote}
                          onChange={(e) => setSurgeryNote(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          placeholder="e.g. Spay, tumor removal, dental surgery..."
                          rows={3}
                          className="w-full border border-border rounded-lg px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40"
                        />
                      </div>
                    )}

                    {selected && service.isPerNight && (
                      <div className="mt-3 p-4 bg-white border border-primary/20 rounded-xl shadow-sm z-10 relative">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-foreground">Number of nights</span>
                          <div className="flex items-center gap-4 bg-gray-50 rounded-lg p-1 border">
                            <button 
                              data-testid="button-hotel-minus"
                              onClick={(e) => { e.stopPropagation(); setHotelNights(Math.max(1, hotelNights - 1)); }}
                              className="w-10 h-10 flex items-center justify-center bg-white rounded-md shadow-sm border hover:bg-gray-50"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="w-6 text-center font-bold text-lg">{hotelNights}</span>
                            <button 
                              data-testid="button-hotel-plus"
                              onClick={(e) => { e.stopPropagation(); setHotelNights(Math.min(14, hotelNights + 1)); }}
                              className="w-10 h-10 flex items-center justify-center bg-white rounded-md shadow-sm border hover:bg-gray-50"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-auto pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-6 bg-white/50 p-6 rounded-3xl">
              <div>
                <p className="text-muted-foreground mb-1">Estimated Total</p>
                <div className="text-4xl font-bold text-foreground">
                  {formatPrice(calculateSubtotal())}
                </div>
                {calculateTotalMinutes() > 0 && (
                  <p className="text-sm text-muted-foreground mt-1 flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    ~{calculateTotalMinutes()} mins service time
                  </p>
                )}
              </div>
              
              <button
                data-testid="button-confirm-services"
                disabled={selectedServices.size === 0}
                onClick={startService}
                className={`px-12 py-4 rounded-full text-xl font-bold transition-all
                  ${selectedServices.size > 0 
                    ? 'bg-primary text-white shadow-lg hover:bg-primary/90 hover:shadow-xl active:scale-95' 
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
              >
                Confirm & Start
              </button>
            </div>
          </motion.div>
        )}

        {step === "2b" && (
          <motion.div
            key="step2b"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full max-w-4xl flex flex-col"
          >
            <div className="flex items-center justify-between mb-8 pb-6 border-b">
              <button
                data-testid="button-back-to-services"
                onClick={() => setStep(2)}
                className="flex items-center text-muted-foreground hover:text-foreground transition-colors p-2 -ml-2 rounded-lg hover:bg-gray-100"
              >
                <ArrowLeft className="w-6 h-6 mr-2" />
                <span className="text-lg font-medium">Back</span>
              </button>
              <div className="flex items-center bg-primary/10 px-6 py-2 rounded-full">
                <span className="text-primary font-semibold text-lg">Choose your staff member</span>
              </div>
            </div>

            <div className="text-center mb-10">
              <UserCheck className="w-12 h-12 text-primary mx-auto mb-4" />
              <h2 className="text-3xl font-bold mb-3">Select a Doctor or Groomer</h2>
              <p className="text-muted-foreground text-lg">Choose who you'd like to handle your pet's care.</p>
            </div>

            {staff.filter(s => s.available).length === 0 && (
              <div className="text-center py-12 bg-white rounded-2xl border">
                <p className="text-muted-foreground text-lg">No staff members available right now.</p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {staff.filter(s => s.available).map(member => (
                <button
                  key={member.id}
                  data-testid={`button-staff-${member.id}`}
                  onClick={() => confirmStaff(member.name)}
                  className="flex items-center gap-6 p-6 bg-white border-2 border-border hover:border-primary rounded-2xl text-left transition-all hover:shadow-lg group"
                >
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center shrink-0 ${member.role === "Doctor" ? "bg-blue-100" : "bg-purple-100"}`}>
                    <Users className={`w-8 h-8 ${member.role === "Doctor" ? "text-blue-600" : "text-purple-600"}`} />
                  </div>
                  <div>
                    <div className="text-xl font-bold group-hover:text-primary transition-colors">{member.name}</div>
                    <div className={`text-sm font-medium mt-1 ${member.role === "Doctor" ? "text-blue-600" : "text-purple-600"}`}>{member.role}</div>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="w-full max-w-3xl text-center"
          >
            <div className="bg-white p-12 rounded-[2rem] shadow-xl border relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-gray-100">
                <motion.div 
                  className="h-full bg-primary"
                  initial={{ width: "0%" }}
                  animate={{ width: `${((initialTime - timeLeft) / initialTime) * 100}%` }}
                  transition={{ ease: "linear", duration: 1 }}
                />
              </div>

              <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-8 animate-pulse">
                <Clock className="w-12 h-12 text-primary" />
              </div>
              
              <h2 className="text-4xl font-bold mb-4 text-foreground">Service In Progress...</h2>
              <p className="text-xl text-muted-foreground mb-8">Please wait while we take care of your pet.</p>
              
              <div className="bg-gray-50 rounded-2xl p-6 mb-10 max-w-md mx-auto text-left">
                <div className="mb-4 pb-4 border-b">
                  <span className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Assigned Staff</span>
                  <div className="text-lg font-medium text-foreground mt-1">{assignedStaff}</div>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Services</span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {Array.from(selectedServices).map(id => (
                      <span key={id} className="bg-white border px-3 py-1 rounded-full text-sm font-medium">
                        {services.find(s => s.id === id)?.name}
                      </span>
                    ))}
                  </div>
                </div>
                {Array.from(selectedServices).some(id => services.find(s => s.id === id)?.isSurgery) && surgeryNote && (
                  <div className="mt-4 pt-4 border-t">
                    <span className="text-sm text-muted-foreground uppercase tracking-wider font-semibold">Surgery Details</span>
                    <p className="text-foreground mt-1 text-sm italic">"{surgeryNote}"</p>
                  </div>
                )}
              </div>

              <div className="text-6xl font-mono font-bold text-primary tabular-nums">
                {Math.floor(timeLeft / 60).toString().padStart(2, '0')}:{(timeLeft % 60).toString().padStart(2, '0')}
              </div>
              <p className="text-sm text-muted-foreground mt-4">Simulated countdown</p>

              <button
                data-testid="button-skip-wait"
                onClick={() => { setTimeLeft(0); setStep(4); }}
                className="mt-6 text-sm text-muted-foreground hover:text-foreground underline cursor-pointer transition-colors"
              >
                Skip wait (demo only)
              </button>
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div
            key="step4"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-4xl text-center"
          >
             <div className="w-28 h-28 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8">
              <CheckCircle2 className="w-16 h-16 text-green-600" />
            </div>
            
            <h2 className="text-5xl font-extrabold mb-6">Service Complete!</h2>
            <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto">
              {assignedStaff} has finished with your pet. Please proceed to payment to complete your visit.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto">
              <button
                data-testid="button-pay-online"
                onClick={() => setStep("5A")}
                className="flex flex-col items-center justify-center p-10 bg-white border-2 border-border hover:border-primary rounded-3xl hover:shadow-xl transition-all group"
              >
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <CreditCard className="w-8 h-8 text-primary" />
                </div>
                <span className="text-2xl font-bold mb-2">Pay Online</span>
                <span className="text-muted-foreground">Quick & contactless</span>
              </button>

              <button
                data-testid="button-pay-cashier"
                onClick={() => setStep("5B")}
                className="flex flex-col items-center justify-center p-10 bg-white border-2 border-border hover:border-primary rounded-3xl hover:shadow-xl transition-all group"
              >
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Banknote className="w-8 h-8 text-primary" />
                </div>
                <span className="text-2xl font-bold mb-2">Pay at Cashier</span>
                <span className="text-muted-foreground">Cash or physical card</span>
              </button>
            </div>
          </motion.div>
        )}

        {step === "5A" && (
          <motion.div key="step5A" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full text-center">
            <h2 className="text-3xl font-bold mb-8">Online Checkout</h2>
            <BillDetails />
            <div className="mt-12 space-x-6">
              <button 
                data-testid="button-back-to-pay-choice"
                onClick={() => setStep(4)} 
                className="px-8 py-4 rounded-full text-lg font-medium bg-white border-2 border-border hover:border-primary hover:text-primary cursor-pointer transition-colors"
              >
                Go Back
              </button>
              <button 
                data-testid="button-confirm-payment"
                onClick={() => {
                  saveTransaction("online");
                  setStep("5A-Done");
                }} 
                className="px-12 py-4 rounded-full text-lg font-bold bg-primary text-white shadow-lg hover:bg-primary/90 hover:shadow-xl transition-all"
              >
                Confirm Payment
              </button>
            </div>
          </motion.div>
        )}

        {step === "5B" && (
          <motion.div key="step5B" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full text-center">
            <h2 className="text-3xl font-bold mb-8">Pay at Cashier</h2>
            <BillDetails />
            <div className="mt-8 p-6 bg-yellow-50 text-yellow-800 rounded-2xl max-w-lg mx-auto border border-yellow-200">
              <p className="font-medium text-lg">Please proceed to the cashier counter to complete your payment.</p>
              <p className="mt-2 text-yellow-700">Present this screen or your name to the staff.</p>
            </div>
            <div className="mt-12 space-x-6">
              <button 
                data-testid="button-back-to-pay-choice-cashier"
                onClick={() => setStep(4)} 
                className="px-8 py-4 rounded-full text-lg font-medium bg-white border-2 border-border hover:border-primary hover:text-primary cursor-pointer transition-colors"
              >
                Go Back
              </button>
              <button 
                data-testid="button-payment-received"
                onClick={() => {
                  saveTransaction("cashier");
                  setStep("5B-Done");
                }} 
                className="px-12 py-4 rounded-full text-lg font-bold bg-primary text-white shadow-lg hover:bg-primary/90 hover:shadow-xl transition-all"
              >
                Payment Received
              </button>
            </div>
          </motion.div>
        )}

        {(step === "5A-Done" || step === "5B-Done") && (
          <motion.div key="stepDone" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="w-full text-center">
            <div className="w-32 h-32 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8">
              <CheckCircle2 className="w-20 h-20 text-green-600" />
            </div>
            <h2 className="text-5xl font-extrabold mb-6">Thank You!</h2>
            <p className="text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto">
              Your visit is complete. We hope you and your pet had a great experience at Paws & Care.
            </p>
            <button 
              data-testid="button-start-new-visit"
              onClick={resetAll} 
              className="px-12 py-4 rounded-full text-xl font-bold bg-primary text-white shadow-lg hover:bg-primary/90 hover:shadow-xl transition-all"
            >
              Start New Visit
            </button>
          </motion.div>
        )}

        {step === "admin" && (
          <motion.div key="admin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full h-full max-h-screen overflow-y-auto bg-background absolute inset-0 z-50 p-6">
            <AdminPanel />
          </motion.div>
        )}

        {step === "cashier-login" && (
          <motion.div key="cashier-login" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} className="w-full h-full bg-background absolute inset-0 z-50 flex items-center justify-center">
            <CashierLoginScreen />
          </motion.div>
        )}

        {step === "cashier" && (
          <motion.div key="cashier" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full h-full bg-background absolute inset-0 z-50">
            <CashierPanel />
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}
