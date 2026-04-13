import { motion } from "motion/react";
import { XCircle, AlertCircle, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export function PaymentFail() {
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
            className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center"
          >
            <XCircle className="w-10 h-10 text-red-600" />
          </motion.div>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-zinc-900">Payment Failed</h1>
          <p className="text-zinc-500">
            Something went wrong with your transaction. No charges were made.
          </p>
        </div>

        <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100 text-left space-y-3">
          <div className="flex items-center gap-3 text-sm">
            <AlertCircle className="w-4 h-4 text-red-500" />
            <span className="text-zinc-600">Please try again or use a different payment method.</span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <Button asChild className="w-full h-12 bg-orange-500 hover:bg-orange-600 text-white rounded-xl shadow-lg shadow-orange-500/20">
            <Link to="/">
              <RefreshCcw className="w-4 h-4 mr-2" />
              Try Again
            </Link>
          </Button>
          <Button asChild variant="ghost" className="w-full h-12 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100">
            <Link to="/">Cancel</Link>
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
