import { motion } from "motion/react";
import { CheckCircle2, Calendar, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export function PaymentSuccess() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#f8f9fa]">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white border border-zinc-200 p-8 rounded-3xl text-center space-y-6 shadow-xl shadow-zinc-200/50"
      >
        <div className="flex justify-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", damping: 12, stiffness: 200, delay: 0.2 }}
            className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center"
          >
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </motion.div>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-zinc-900">Booking Confirmed!</h1>
          <p className="text-zinc-500">
            Your payment was successful and your gym session is now reserved.
          </p>
        </div>

        <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100 text-left space-y-3">
          <div className="flex items-center gap-3 text-sm">
            <Calendar className="w-4 h-4 text-orange-500" />
            <span className="text-zinc-600">Check your email for the access code.</span>
          </div>
        </div>

        <Button asChild className="w-full h-12 bg-orange-500 hover:bg-orange-600 text-white rounded-xl shadow-lg shadow-orange-500/20">
          <Link to="/">
            Back to Home
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </Button>
      </motion.div>
    </div>
  );
}
