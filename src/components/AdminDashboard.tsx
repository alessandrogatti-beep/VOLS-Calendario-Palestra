import * as React from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format, isSameDay } from "date-fns";
import { Calendar as CalendarIcon, User, Mail, Shield, ArrowLeft, Trash2, Plus } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { db, collection, addDoc, query, onSnapshot, Timestamp, where, auth, signInWithGoogle } from "../firebase";
import { deleteDoc, doc } from "firebase/firestore";
import { onAuthStateChanged, User as FirebaseUser, signOut } from "firebase/auth";

interface Booking {
  id: string;
  date: Date;
  clientName: string;
  suite?: string;
  status: string;
  createdAt: Date;
}

export function AdminDashboard() {
  const [bookings, setBookings] = React.useState<Booking[]>([]);
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(new Date());
  const [name, setName] = React.useState("");
  const [suite, setSuite] = React.useState("");
  const [isAdding, setIsAdding] = React.useState(false);
  const [user, setUser] = React.useState<FirebaseUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = React.useState(true);

  React.useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthLoading(false);
    });

    const q = query(collection(db, "bookings"));
    const unsubscribeBookings = onSnapshot(q, (snapshot) => {
      const fetchedBookings = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          date: (data.date as Timestamp).toDate(),
          clientName: data.clientName,
          suite: data.suite,
          status: data.status,
          createdAt: (data.createdAt as Timestamp).toDate(),
        };
      });
      setBookings(fetchedBookings.sort((a, b) => b.date.getTime() - a.date.getTime()));
    });

    return () => {
      unsubscribeAuth();
      unsubscribeBookings();
    };
  }, []);

  const isAdmin = user?.email?.endsWith("@myhomeincomo.com");

  const bookedDates = bookings
    .filter(b => b.status === "confirmed")
    .map(b => b.date);

  const handleManualBlock = async () => {
    if (!isAdmin) {
      toast.error("You must be logged in as an admin to perform this action");
      return;
    }
    if (!selectedDate || !name || !suite) {
      toast.error("Please fill in all fields and select a date");
      return;
    }

    // Check if already booked
    const alreadyBooked = bookings.some(b => isSameDay(b.date, selectedDate) && b.status === "confirmed");
    if (alreadyBooked) {
      toast.error("This date is already booked");
      return;
    }

    setIsAdding(true);
    try {
      await addDoc(collection(db, "bookings"), {
        date: Timestamp.fromDate(selectedDate),
        clientName: name,
        suite: suite,
        status: "confirmed", // Admin blocks are automatically confirmed
        createdAt: Timestamp.now()
      });
      toast.success("Date blocked successfully");
      setName("");
      setSuite("");
    } catch (error) {
      console.error("Error blocking date:", error);
      toast.error("Failed to block date");
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!isAdmin) {
      toast.error("You must be logged in as an admin to delete bookings");
      return;
    }
    try {
      await deleteDoc(doc(db, "bookings", id));
      toast.success("Booking deleted");
    } catch (error) {
      console.error("Error deleting booking:", error);
      toast.error("Failed to delete booking");
    }
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#f8f9fa]">
        <Card className="max-w-md w-full bg-white border-zinc-200 shadow-xl shadow-zinc-200/50 p-8 text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-orange-500/10 flex items-center justify-center mx-auto">
            <Shield className="w-10 h-10 text-orange-500" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-zinc-900">Admin Access</h1>
            <p className="text-zinc-500">Please sign in with your admin account to continue.</p>
          </div>
          <Button onClick={signInWithGoogle} className="w-full bg-orange-500 hover:bg-orange-600 h-12 text-lg text-white">
            Sign in with Google
          </Button>
          <Button asChild variant="ghost" className="w-full text-zinc-400">
            <Link to="/">Back to Home</Link>
          </Button>
        </Card>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#f8f9fa]">
        <Card className="max-w-md w-full bg-white border-zinc-200 shadow-xl shadow-zinc-200/50 p-8 text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center mx-auto">
            <Shield className="w-10 h-10 text-red-500" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-zinc-900">Access Denied</h1>
            <p className="text-zinc-500">Your account ({user.email}) does not have admin privileges.</p>
          </div>
          <Button onClick={() => signOut(auth)} variant="outline" className="w-full h-12">
            Sign Out
          </Button>
          <Button asChild variant="ghost" className="w-full text-zinc-400">
            <Link to="/">Back to Home</Link>
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button asChild variant="ghost" className="rounded-full w-10 h-10 p-0">
              <Link to="/">
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-zinc-900 flex items-center gap-2">
                <Shield className="w-8 h-8 text-orange-500" />
                Admin Dashboard
              </h1>
              <p className="text-zinc-500">Manage bookings and facility availability</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-zinc-900">{user.displayName}</p>
              <p className="text-xs text-zinc-500">{user.email}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => signOut(auth)}>
              Sign Out
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Manual Blocking */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="bg-white border-zinc-200 shadow-xl shadow-zinc-200/50">
              <CardHeader>
                <CardTitle className="text-xl">Block a Date</CardTitle>
                <CardDescription>Manually add a confirmed booking</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border rounded-lg p-2 bg-zinc-50">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    disabled={bookedDates}
                    modifiers={{ booked: bookedDates }}
                    modifiersClassNames={{
                      booked: "line-through text-zinc-300 opacity-50"
                    }}
                    className="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-name">Guest Name</Label>
                  <Input 
                    id="admin-name" 
                    placeholder="Guest Name" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-zinc-50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-suite">Suite Booked</Label>
                  <select 
                    id="admin-suite"
                    className="flex h-10 w-full rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 text-zinc-900"
                    value={suite}
                    onChange={(e) => setSuite(e.target.value)}
                  >
                    <option value="" disabled>Select suite</option>
                    <option value="Suite Reale">Suite Reale</option>
                    <option value="Suite Imperiale">Suite Imperiale</option>
                    <option value="Suite Eccelsa">Suite Eccelsa</option>
                    <option value="Suite Nobile">Suite Nobile</option>
                    <option value="Suite prestige">Suite prestige</option>
                  </select>
                </div>
                <Button 
                  onClick={handleManualBlock} 
                  disabled={isAdding}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white"
                >
                  {isAdding ? "Processing..." : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      Block Date
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Right: Bookings List */}
          <div className="lg:col-span-8 space-y-6">
            <Card className="bg-white border-zinc-200 shadow-xl shadow-zinc-200/50">
              <CardHeader>
                <CardTitle className="text-xl">All Bookings</CardTitle>
                <CardDescription>Overview of all confirmed and pending requests</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border border-zinc-100 overflow-hidden">
                  <Table>
                    <TableHeader className="bg-zinc-50">
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Guest</TableHead>
                        <TableHead>Suite</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {bookings.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8 text-zinc-400">
                            No bookings found
                          </TableCell>
                        </TableRow>
                      ) : (
                        bookings.map((booking) => (
                          <TableRow key={booking.id}>
                            <TableCell className="font-medium">
                              {format(booking.date, "MMM dd, yyyy")}
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col">
                                <span className="text-sm font-medium text-zinc-900">{booking.clientName}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className="text-sm text-zinc-600">{booking.suite || "N/A"}</span>
                            </TableCell>
                            <TableCell>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                booking.status === 'confirmed' 
                                  ? 'bg-green-100 text-green-700' 
                                  : 'bg-yellow-100 text-yellow-700'
                              }`}>
                                {booking.status}
                              </span>
                            </TableCell>
                            <TableCell className="text-right">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => handleDelete(booking.id)}
                                className="text-red-500 hover:text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
