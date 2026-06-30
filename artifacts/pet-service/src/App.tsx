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
  Plus
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Types
type AnimalType = "Reptilians" | "Birds" | "Mammals" | null;
type ServiceType = "Cut Nails" | "Trim Fur" | "Clean Teeth" | "Doctor Appointment" | "Surgery" | "Pet Hotel";

interface ServiceItem {
  id: ServiceType;
  name: string;
  price: number;
  durationMins: number; // in minutes
  durationText?: string;
}

const SERVICES: ServiceItem[] = [
  { id: "Cut Nails", name: "Cut Nails", price: 12, durationMins: 20 },
  { id: "Trim Fur", name: "Trim Fur", price: 25, durationMins: 45 },
  { id: "Clean Teeth", name: "Clean Teeth", price: 18, durationMins: 30 },
  { id: "Doctor Appointment", name: "Doctor Appointment", price: 50, durationMins: 30 },
  { id: "Surgery", name: "Surgery", price: 250, durationMins: 120, durationText: "2 hours" },
  { id: "Pet Hotel", name: "Pet Hotel (per night)", price: 40, durationMins: 0 },
];

const STAFF_NAMES = [
  "Dr. Sarah Mitchell", 
  "Dr. James Torres", 
  "Groomer Alex Rivera", 
  "Groomer Maria Santos"
];

const TAX_RATE = 0.11;

type Step = 1 | 2 | 3 | 4 | "5A" | "5A-Done" | "5B" | "5B-Done";

export default function App() {
  const [step, setStep] = useState<Step>(1);
  const [animal, setAnimal] = useState<AnimalType>(null);
  
  // Service selections
  const [selectedServices, setSelectedServices] = useState<Set<ServiceType>>(new Set());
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

  const handleServiceToggle = (id: ServiceType) => {
    const newSelected = new Set(selectedServices);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedServices(newSelected);
  };

  const isServiceDisabled = (serviceId: ServiceType) => {
    if (animal === "Mammals") return false;
    // For Birds & Reptiles, only Cut Nails & Doctor Appointment are available
    if (serviceId === "Cut Nails" || serviceId === "Doctor Appointment") return false;
    return true;
  };

  const calculateTotalMinutes = () => {
    let total = 0;
    selectedServices.forEach(id => {
      const s = SERVICES.find(x => x.id === id);
      if (s) total += s.durationMins;
    });
    return total;
  };

  const calculateSubtotal = () => {
    let total = 0;
    selectedServices.forEach(id => {
      const s = SERVICES.find(x => x.id === id);
      if (s) {
        if (id === "Pet Hotel") {
          total += s.price * hotelNights;
        } else {
          total += s.price;
        }
      }
    });
    return total;
  };

  const startService = () => {
    const totalMins = calculateTotalMinutes();
    // Compress time: 1 min -> 3 seconds
    const simulatedSeconds = totalMins * 3;
    const timeToRun = Math.max(simulatedSeconds, 5); // At least 5 seconds so user sees it
    
    setInitialTime(timeToRun);
    setTimeLeft(timeToRun);
    setAssignedStaff(STAFF_NAMES[Math.floor(Math.random() * STAFF_NAMES.length)]);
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
    const tax = subtotal * TAX_RATE;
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
            const s = SERVICES.find(x => x.id === id)!;
            const itemPrice = id === "Pet Hotel" ? s.price * hotelNights : s.price;
            return (
              <div key={id} className="flex justify-between items-start text-lg gap-4">
                <span className="text-muted-foreground">
                  {s.name} {id === "Pet Hotel" && `(x${hotelNights} nights)`}
                  {id === "Surgery" && surgeryNote && (
                    <span className="block text-sm text-muted-foreground/70 mt-0.5 italic">"{surgeryNote}"</span>
                  )}
                </span>
                <span className="font-medium shrink-0">${itemPrice.toFixed(2)}</span>
              </div>
            );
          })}
        </div>

        <div className="border-t pt-4 space-y-3">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Tax (11%)</span>
            <span>${tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-2xl font-bold mt-4 pt-4 border-t">
            <span>Total</span>
            <span className="text-primary">${total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 flex flex-col items-center justify-center p-6 sm:p-12 font-sans">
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

            <div className="mt-16 h-20">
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
              {SERVICES.map((service) => {
                const disabled = isServiceDisabled(service.id);
                const selected = selectedServices.has(service.id);
                
                return (
                  <div key={service.id} className="relative">
                    <button
                      data-testid={`button-service-${service.id}`}
                      disabled={disabled}
                      onClick={() => handleServiceToggle(service.id)}
                      className={`w-full text-left p-6 rounded-2xl border-2 transition-all duration-200 flex flex-col h-full
                        ${disabled ? 'opacity-50 border-gray-100 bg-gray-50 cursor-not-allowed grayscale' : 
                          selected ? 'border-primary bg-primary/5' : 'border-border bg-white hover:border-primary/30'}
                      `}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <h3 className={`text-xl font-bold ${selected ? 'text-primary' : 'text-foreground'}`}>
                          {service.id === "Pet Hotel" ? "Pet Hotel" : service.name}
                        </h3>
                        <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 
                          ${selected ? 'border-primary bg-primary text-white' : 'border-gray-300'}`}>
                          {selected && <CheckCircle2 className="w-5 h-5" />}
                        </div>
                      </div>
                      
                      <div className="mt-auto space-y-2">
                        <div className="flex items-center text-2xl font-semibold">
                          ${service.price}
                          {service.id === "Pet Hotel" && <span className="text-base text-muted-foreground ml-1">/ night</span>}
                        </div>
                        {service.durationMins > 0 && (
                          <div className="flex items-center text-muted-foreground">
                            <Clock className="w-4 h-4 mr-2" />
                            {service.durationText || `${service.durationMins} min`}
                          </div>
                        )}
                      </div>
                    </button>
                    
                    {disabled && (
                      <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center">
                         <div className="bg-foreground/80 text-white text-sm font-medium px-4 py-2 rounded-full shadow-md">
                           Not available for {animal?.toLowerCase()}
                         </div>
                      </div>
                    )}

                    {selected && service.id === "Surgery" && (
                      <div className="mt-3 p-4 bg-white border border-primary/20 rounded-xl shadow-sm">
                        <label htmlFor="surgery-note" className="block font-medium text-foreground mb-2">
                          Describe the surgery needed
                        </label>
                        <textarea
                          id="surgery-note"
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

                    {selected && service.id === "Pet Hotel" && (
                      <div className="mt-3 p-4 bg-white border border-primary/20 rounded-xl shadow-sm">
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
                  ${calculateSubtotal().toFixed(2)}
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
                        {SERVICES.find(s => s.id === id)?.name}
                      </span>
                    ))}
                  </div>
                </div>
                {selectedServices.has("Surgery") && surgeryNote && (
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
                className="px-8 py-4 rounded-full text-lg font-medium border-2 hover:bg-gray-50 transition-colors"
              >
                Go Back
              </button>
              <button 
                data-testid="button-confirm-payment"
                onClick={() => setStep("5A-Done")} 
                className="bg-primary text-white px-12 py-4 rounded-full text-xl font-bold shadow-lg hover:shadow-xl hover:bg-primary/90 transition-all active:scale-95"
              >
                Confirm Payment
              </button>
            </div>
          </motion.div>
        )}

        {step === "5A-Done" && (
          <motion.div key="step5A-Done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-2xl text-center">
            <div className="w-32 h-32 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-8">
              <CheckCircle2 className="w-16 h-16 text-primary" />
            </div>
            <h2 className="text-5xl font-extrabold mb-6">Thank You!</h2>
            <p className="text-2xl text-muted-foreground mb-12 leading-relaxed">
              Your payment was received.<br/>You can take your pet at the waiting room.
            </p>
            <button 
              data-testid="button-go-home"
              onClick={resetAll} 
              className="bg-foreground text-background px-12 py-4 rounded-full text-xl font-bold shadow-xl hover:bg-foreground/90 transition-all active:scale-95"
            >
              Finish & Go Home
            </button>
          </motion.div>
        )}

        {step === "5B" && (
          <motion.div key="step5B" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full text-center">
            <h2 className="text-3xl font-bold mb-4">Please pay at the cashier</h2>
            <p className="text-muted-foreground mb-8">Show this screen to the staff member.</p>
            <BillDetails />
            <div className="mt-12 space-x-6">
              <button 
                onClick={() => setStep(4)} 
                className="px-8 py-4 rounded-full text-lg font-medium border-2 hover:bg-gray-50 transition-colors"
              >
                Go Back
              </button>
              <button 
                data-testid="button-staff-payment-received"
                onClick={() => setStep("5B-Done")} 
                className="bg-gray-900 text-white px-12 py-4 rounded-full text-xl font-bold shadow-lg hover:shadow-xl hover:bg-gray-800 transition-all active:scale-95 border-2 border-transparent"
              >
                Staff: Mark as Paid
              </button>
            </div>
          </motion.div>
        )}

        {step === "5B-Done" && (
          <motion.div key="step5B-Done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-2xl text-center">
            <div className="w-32 h-32 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-8">
              <CheckCircle2 className="w-16 h-16 text-primary" />
            </div>
            <h2 className="text-5xl font-extrabold mb-6">Thank You!</h2>
            <p className="text-2xl text-muted-foreground mb-12 leading-relaxed">
              Payment confirmed.<br/>You can take your pet at the waiting room.
            </p>
            <button 
              data-testid="button-go-home"
              onClick={resetAll} 
              className="bg-foreground text-background px-12 py-4 rounded-full text-xl font-bold shadow-xl hover:bg-foreground/90 transition-all active:scale-95"
            >
              Finish & Go Home
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
