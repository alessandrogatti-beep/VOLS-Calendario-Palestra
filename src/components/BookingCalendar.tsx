import * as React from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { format, isSameDay, isBefore, startOfToday } from "date-fns";
import { Calendar as CalendarIcon, Clock, CreditCard, Dumbbell, Info, User, Shield } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { db, collection, addDoc, query, onSnapshot, Timestamp } from "../firebase";

export function BookingCalendar() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const [isBookingModalOpen, setIsBookingModalOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [suite, setSuite] = React.useState("");
  const [bookedDates, setBookedDates] = React.useState<Date[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const q = query(collection(db, "bookings"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const dates = snapshot.docs
        .map(doc => doc.data())
        .filter(data => data.status === "confirmed")
        .map(data => (data.date as Timestamp).toDate());
      setBookedDates(dates);
      setIsLoading(false);
    }, (error) => {
      console.error("Firestore error:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const isBooked = (day: Date) => {
    return bookedDates.some(bookedDate => isSameDay(bookedDate, day));
  };

  const isPast = (day: Date) => {
    return isBefore(day, startOfToday());
  };

  const handleBooking = async () => {
    if (!name || !suite) {
      toast.error("Please fill in all fields");
      return;
    }

    if (!date) return;

    try {
      await addDoc(collection(db, "bookings"), {
        date: Timestamp.fromDate(date),
        clientName: name,
        suite: suite,
        status: "pending",
        createdAt: Timestamp.now()
      });

      toast.success("Booking initiated! Redirecting to Saferpay...");
      
      setTimeout(() => {
        window.location.href = "https://www.saferpay.com/SecurePayGate/MultiUsePayment/313690/17738003/a3436edf-ca26-4cbe-89e3-68670f4cba90";
      }, 1500);
    } catch (error) {
      console.error("Error creating booking:", error);
      toast.error("Failed to initiate booking. Please try again.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 md:py-24">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <Badge variant="outline" className="border-orange-500/50 text-orange-600 bg-orange-50 px-3 py-1">
              Premium Facility Access
            </Badge>
            <h1 className="text-4xl md:text-6xl font-light tracking-tighter text-zinc-900 leading-tight">
              Villa Olmo <span className="font-bold text-orange-500">Luxury Suites</span>
              <br />
              <span className="text-2xl md:text-3xl font-medium text-zinc-600">Gym and Sauna</span>
            </h1>
            <p className="text-zinc-500 max-w-md text-lg">
              Elevate your stay with a gym session and a relaxing sauna
            </p>
          </div>
          
          <div className="flex items-center gap-4 text-sm text-zinc-400">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-orange-500" />
              <span>Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-zinc-200" />
              <span>Booked</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <Card className="lg:col-span-7 bg-white border-zinc-200 shadow-xl shadow-zinc-200/50 overflow-hidden">
            <CardHeader className="border-b border-zinc-100 pb-6">
              <div className="flex items-center gap-3">
                <CalendarIcon className="w-5 h-5 text-orange-500" />
                <CardTitle className="text-xl font-medium text-zinc-900">Select a Date</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                className="p-6 w-full"
                disabled={(date) => isBooked(date) || isPast(date)}
                modifiers={{ booked: bookedDates }}
                modifiersClassNames={{
                  booked: "line-through text-zinc-300 opacity-50"
                }}
                classNames={{
                  day_selected: "bg-orange-500 text-white hover:bg-orange-600 focus:bg-orange-500",
                  day_today: "bg-zinc-100 text-zinc-900",
                  day: "h-12 w-12 text-base font-normal aria-selected:opacity-100 hover:bg-zinc-50 rounded-lg transition-colors",
                  head_cell: "text-zinc-400 font-medium text-sm pb-4",
                  nav_button: "hover:bg-zinc-100 rounded-full p-1 transition-colors",
                }}
              />
            </CardContent>
          </Card>

          <div className="lg:col-span-5 space-y-6">
            <AnimatePresence mode="wait">
              {date ? (
                <motion.div
                  key={date.toISOString()}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <Card className="bg-white border-zinc-200 shadow-xl shadow-zinc-200/50">
                    <CardHeader>
                      <CardTitle className="text-2xl text-zinc-900">Booking Details</CardTitle>
                      <CardDescription className="text-zinc-500">
                        You've selected {format(date, "MMMM do, yyyy")}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="space-y-4">
                        <div className="flex items-center gap-4 p-4 rounded-xl bg-zinc-50 border border-zinc-100">
                          <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center">
                            <Clock className="w-5 h-5 text-orange-500" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-zinc-900">Session Duration</p>
                            <p className="text-xs text-zinc-500">Whole Day Access</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 p-4 rounded-xl bg-zinc-50 border border-zinc-100">
                          <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center">
                            <Dumbbell className="w-5 h-5 text-orange-500" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-zinc-900">Equipment</p>
                            <p className="text-xs text-zinc-500">All-access to premium gear</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 p-4 rounded-xl bg-zinc-50 border border-zinc-100">
                          <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center">
                            <Info className="w-5 h-5 text-orange-500" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-zinc-900">Sauna</p>
                            <p className="text-xs text-zinc-500">Private sauna session included</p>
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-zinc-100">
                        <div className="flex justify-between items-center mb-6">
                          <span className="text-zinc-500">Total Price</span>
                          <span className="text-3xl font-bold text-zinc-900">€50</span>
                        </div>
                        
                        <Dialog open={isBookingModalOpen} onOpenChange={setIsBookingModalOpen}>
                          <DialogTrigger asChild>
                            <Button className="w-full h-14 text-lg bg-orange-500 hover:bg-orange-600 text-white rounded-xl transition-all active:scale-[0.98] shadow-lg shadow-orange-500/20">
                              Book Now
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="bg-white border-zinc-200 text-zinc-900">
                            <DialogHeader>
                              <DialogTitle className="text-2xl">Complete your booking</DialogTitle>
                              <DialogDescription className="text-zinc-500">
                                Enter your details to proceed to secure payment.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                              <div className="space-y-2">
                                <Label htmlFor="name" className="text-zinc-700">Full Name</Label>
                                <Input 
                                  id="name" 
                                  placeholder="John Doe" 
                                  className="bg-zinc-50 border-zinc-200 focus:ring-orange-500 text-zinc-900"
                                  value={name}
                                  onChange={(e) => setName(e.target.value)}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="suite" className="text-zinc-700">Which suite did you book?</Label>
                                <select 
                                  id="suite"
                                  className="flex h-10 w-full rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 text-zinc-900"
                                  value={suite}
                                  onChange={(e) => setSuite(e.target.value)}
                                >
                                  <option value="" disabled>Select your suite</option>
                                  <option value="Suite Reale">Suite Reale</option>
                                  <option value="Suite Imperiale">Suite Imperiale</option>
                                  <option value="Suite Eccelsa">Suite Eccelsa</option>
                                  <option value="Suite Nobile">Suite Nobile</option>
                                  <option value="Suite prestige">Suite prestige</option>
                                </select>
                              </div>
                            </div>
                            <DialogFooter>
                              <Button 
                                onClick={handleBooking}
                                className="w-full bg-orange-500 hover:bg-orange-600 h-12 text-lg text-white"
                              >
                                <CreditCard className="w-5 h-5 mr-2" />
                                Proceed to Payment
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-zinc-200 rounded-3xl bg-zinc-50/50"
                >
                  <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center mb-4">
                    <Info className="w-8 h-8 text-zinc-300" />
                  </div>
                  <h3 className="text-xl font-medium text-zinc-600">No Date Selected</h3>
                  <p className="text-zinc-400 mt-2">Please select an available date from the calendar to see session details.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
        
        <div className="mt-24 pt-8 border-t border-zinc-200 flex justify-center">
          <Button asChild variant="ghost" className="text-zinc-400 hover:text-zinc-600">
            <Link to="/admin" className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Admin Access
            </Link>
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
