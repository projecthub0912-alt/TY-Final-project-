import { useEffect, useState } from "react";
import { geocodeAddress, calculateDistance } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/services/firebase";
import { doc, getDoc, updateDoc, collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Loader2, MapPin, Activity, User, Heart, HandHeart, Phone, AlertTriangle, Search, CheckCircle, HeartHandshake } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { toast } from "sonner";

interface UserProfile {
    name: string;
    email: string;
    bloodGroup: string;
    organType: string;
    userType: 'donor' | 'receiver';
    phone?: string;
    address?: string;
    location?: {
        lat: number;
        lon: number;
    };
    distance?: number;
}



const Dashboard = () => {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState<UserProfile | null>(null);

    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [dialogType, setDialogType] = useState<'donor' | 'receiver'>('donor');
    const [selectedMatch, setSelectedMatch] = useState<UserProfile | null>(null);
    const [formData, setFormData] = useState({
        bloodGroup: '',
        organType: '',
        phone: '',
        address: ''
    });

    useEffect(() => {
        const fetchProfile = async () => {
            if (!currentUser) return;
            try {
                const docRef = doc(db, "users", currentUser.uid);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const data = docSnap.data() as UserProfile;
                    setProfile(data);
                    setFormData({
                        bloodGroup: data.bloodGroup || '',
                        organType: data.organType || '',
                        phone: data.phone || '',
                        address: data.address || ''
                    });
                }
            } catch (err) {
                console.error("Failed to fetch profile", err);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [currentUser]);

    // Fetch Matches when profile changes


    // Fetch History
    useEffect(() => {
        const fetchHistory = async () => {
            if (!currentUser) return;
            try {
                const q = query(
                    collection(db, "users", currentUser.uid, "history"),
                    orderBy("createdAt", "desc")
                );
                const querySnapshot = await getDocs(q);
                const hist: any[] = [];
                querySnapshot.forEach((doc) => {
                    hist.push({ id: doc.id, ...doc.data() });
                });
                setHistory(hist);
            } catch (error) {
                console.error("Error fetching history:", error);
                // Fallback if index missing or other error, just don't show history
            }
        };
        fetchHistory();
    }, [currentUser]);

    const handleOpenDialog = (type: 'donor' | 'receiver') => {
        setDialogType(type);
        setIsDialogOpen(true);
    };

    const handleUpdateProfile = async () => {
        if (!currentUser) return;
        try {
            const docRef = doc(db, "users", currentUser.uid);
            const updatedData = {
                ...formData,
                userType: dialogType,
            };

            // Geocode Address
            if (formData.address) {
                const coords = await geocodeAddress(formData.address);
                if (coords) {
                    // @ts-ignore - merging location into updatedData
                    updatedData.location = coords;
                }
            }

            await updateDoc(docRef, updatedData);

            setProfile(prev => prev ? { ...prev, ...updatedData } : null);
            setIsDialogOpen(false);
            toast.success("Profile updated successfully!");
        } catch (error) {
            console.error("Error updating profile:", error);
            toast.error("Failed to update profile.");
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Header />
            <main className="flex-1 container mx-auto p-4 py-8">
                <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
                <div className="flex flex-col md:flex-row gap-4 mb-8">
                    <Button
                        size="lg"
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white gap-2 h-16 text-lg"
                        onClick={() => navigate('/donate')}
                    >
                        <Heart className="h-6 w-6" />
                        Register
                    </Button>

                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Profile Card */}
                    <Card className="md:col-span-1">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                Profile
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <span className="text-sm text-muted-foreground">Name</span>
                                <p className="font-medium">{profile?.name || currentUser?.email}</p>
                            </div>
                            <div>
                                <span className="text-sm text-muted-foreground">User Type</span>
                                <p className="font-medium capitalize">{profile?.userType}</p>
                            </div>
                            <div>
                                <span className="text-sm text-muted-foreground">Blood Group</span>
                                <p className="font-medium">{profile?.bloodGroup}</p>
                            </div>
                            <div>
                                <span className="text-sm text-muted-foreground">Organ Interest</span>
                                <p className="font-medium">{profile?.organType}</p>
                            </div>
                            <Button variant="outline" className="w-full mt-4" onClick={() => logout()}>
                                Logout
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Right Column: Matches & History */}
                    <div className="md:col-span-2 space-y-6">
                        {/* Matches Card */}
                        {/* Match Status Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <HeartHandshake className="h-5 w-5 text-red-500" />
                                    Match Status
                                </CardTitle>
                                <CardDescription>
                                    Current status of your organ request/donation.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                {history.find((h: any) => h.status === 'active' || h.status === 'matched') ? (
                                    (() => {
                                        const activeRequest = history.find((h: any) => h.status === 'active' || h.status === 'matched');
                                        return (
                                            <div className="space-y-4">
                                                <div className="p-4 border rounded-lg bg-card">
                                                    <div className="flex justify-between items-start mb-4">
                                                        <div>
                                                            <h3 className="font-semibold text-lg">{activeRequest.organType} {activeRequest.requestType === 'donate' ? 'Donation' : 'Request'}</h3>
                                                            <p className="text-sm text-muted-foreground">Submitted on {activeRequest.createdAt?.seconds ? new Date(activeRequest.createdAt.seconds * 1000).toLocaleDateString() : 'Recent'}</p>
                                                        </div>
                                                        <span className={`px-2 py-1 rounded text-xs font-bold ${activeRequest.status === 'matched' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                                                            }`}>
                                                            {activeRequest.status === 'matched' ? 'MATCH FOUND' : 'SEARCHING'}
                                                        </span>
                                                    </div>

                                                    {activeRequest.status === 'matched' && activeRequest.matchedWith ? (
                                                        <div className="bg-green-50 border border-green-200 rounded-lg p-4 space-y-3">
                                                            <div className="flex items-center gap-2 text-green-800 font-semibold mb-2">
                                                                <CheckCircle className="h-5 w-5" />
                                                                <span>Good News! We found a match.</span>
                                                            </div>
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                                                <div>
                                                                    <p className="font-medium text-gray-600">Name</p>
                                                                    <p className="text-lg">{activeRequest.matchedWith.name}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="font-medium text-gray-600">Contact</p>
                                                                    <p className="text-lg font-bold">{activeRequest.matchedWith.phone}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="font-medium text-gray-600">Email</p>
                                                                    <p>{activeRequest.matchedWith.email}</p>
                                                                </div>
                                                                <div>
                                                                    <p className="font-medium text-gray-600">Location</p>
                                                                    <p>{activeRequest.matchedWith.location}</p>
                                                                </div>
                                                            </div>
                                                            <div className="mt-4 pt-3 border-t border-green-200">
                                                                <Button className="w-full bg-green-600 hover:bg-green-700" onClick={() => window.open(`tel:${activeRequest.matchedWith.phone}`)}>
                                                                    <Phone className="h-4 w-4 mr-2" /> Call Now
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="text-center py-6 bg-muted/30 rounded-lg">
                                                            <div className="flex flex-col items-center">
                                                                <Search className="h-8 w-8 text-muted-foreground mb-2 animate-pulse" />
                                                                <p className="font-medium">Searching for compatible matches...</p>
                                                                <p className="text-sm text-muted-foreground max-w-xs mx-auto mt-1">
                                                                    We are currently looking for a compatible donor/receiver in your area. You will be notified once a match is approved.
                                                                </p>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })()
                                ) : (
                                    <div className="text-center py-8 text-muted-foreground">
                                        <p>No active requests. Please register to donate or receive.</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Registration Status / History Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Activity className="h-5 w-5" />
                                    Request History
                                </CardTitle>
                                <CardDescription>
                                    Track your donation and request activities. Total Activities: {history.length + (profile?.organType ? 1 : 0)}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">

                                {/* Current Profile Status (if not in history, loosely checking) */}
                                {profile?.userType && profile?.organType && (
                                    <div className="rounded-lg border p-4 bg-muted/50 mb-4">
                                        <div className="flex items-start gap-4">
                                            <div className={`p-3 rounded-full ${profile.userType === 'donor' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
                                                {profile.userType === 'donor' ? <Heart className="h-6 w-6" /> : <HandHeart className="h-6 w-6" />}
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-lg">
                                                    Active {profile.userType === 'donor' ? 'Donation' : 'Request'} (Profile)
                                                </h3>
                                                <p className="text-muted-foreground mt-1">
                                                    {profile.userType === 'donor'
                                                        ? `Registered to donate: ${profile.organType}`
                                                        : `Requesting: ${profile.organType}`}
                                                </p>
                                                <div className="flex gap-4 mt-2">
                                                    <span className="text-xs font-medium px-2 py-1 bg-background rounded border">
                                                        Status: Active
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* History Items */}
                                {history.length > 0 ? (
                                    <div className="space-y-4">
                                        {history.map((item) => (
                                            <div key={item.id} className="rounded-lg border p-4">
                                                <div className="flex items-start gap-4">
                                                    <div className={`p-3 rounded-full ${item.requestType === 'donate' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
                                                        {item.requestType === 'donate' ? <Heart className="h-6 w-6" /> : <HandHeart className="h-6 w-6" />}
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex justify-between items-start">
                                                            <h3 className="font-semibold text-lg capitalize">
                                                                {item.requestType === 'donate' ? 'Donation: ' : 'Request: '}
                                                                {item.organType || 'Blood'}
                                                            </h3>
                                                            <span className="text-xs text-muted-foreground">
                                                                {item.createdAt?.seconds ? new Date(item.createdAt.seconds * 1000).toLocaleDateString() : 'Just now'}
                                                            </span>
                                                        </div>

                                                        <p className="text-muted-foreground mt-1">
                                                            {item.requestType === 'donate'
                                                                ? `Pledged to donate ${item.organType || 'Blood'}. Conditions: ${Array.isArray(item.conditions) ? item.conditions.join(', ') : 'None'}`
                                                                : `Requesting ${item.organType || 'Blood'} for patient.`}
                                                        </p>

                                                        <div className="flex gap-2 mt-2 flex-wrap">
                                                            {item.bloodType && (
                                                                <span className="text-xs bg-secondary px-2 py-1 rounded">
                                                                    Blood: {item.bloodType}
                                                                </span>
                                                            )}
                                                            {item.organType && (
                                                                <span className="text-xs bg-secondary px-2 py-1 rounded">
                                                                    Organ: {item.organType}
                                                                </span>
                                                            )}
                                                            <span className={`text-xs px-2 py-1 rounded border ${item.status === 'active' ? 'bg-green-50 text-green-700 border-green-200' : ''}`}>
                                                                {item.status || 'Submitted'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    !profile?.organType && (
                                        <div className="text-center py-8 text-muted-foreground">
                                            <p>No history found.</p>
                                        </div>
                                    )
                                )}

                            </CardContent>
                        </Card>
                    </div>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>
                                {dialogType === 'donor' ? 'Register as Donor' : 'Register as Recipient'}
                            </DialogTitle>
                            <DialogDescription>
                                Enter your details to {dialogType === 'donor' ? 'donate' : 'receive'} organs.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label htmlFor="blood-group">Blood Group</Label>
                                <Select
                                    value={formData.bloodGroup}
                                    onValueChange={(value) => setFormData({ ...formData, bloodGroup: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Blood Group" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                                            <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="organ">Organ</Label>
                                <Select
                                    value={formData.organType}
                                    onValueChange={(value) => setFormData({ ...formData, organType: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Organ" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {['Blood', 'Kidney', 'Liver', 'Heart', 'Lungs', 'Pancreas', 'Cornea'].map(organ => (
                                            <SelectItem key={organ} value={organ}>{organ}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="phone">Phone Number</Label>
                                <Input
                                    id="phone"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    placeholder="+91 98765 43210"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="address">Address</Label>
                                <Input
                                    id="address"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    placeholder="City, State"
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="submit" onClick={handleUpdateProfile}>Save Details</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* Emergency Contact Dialog */}
                <Dialog open={!!selectedMatch} onOpenChange={(open) => !open && setSelectedMatch(null)}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2 text-destructive">
                                <AlertTriangle className="h-5 w-5" />
                                Emergency Contact
                            </DialogTitle>
                            <DialogDescription>
                                This contact information is provided for emergency coordination and donation facilitation only.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="py-6 space-y-4">
                            <div className="p-4 bg-muted rounded-lg text-center">
                                <p className="text-sm text-muted-foreground mb-1">Primary Contact</p>
                                <a href={`tel:${selectedMatch?.phone}`} className="text-2xl font-bold text-primary hover:underline">
                                    {selectedMatch?.phone || "No phone number available"}
                                </a>
                            </div>
                            <div className="text-sm text-muted-foreground space-y-2">
                                <p><strong>Name:</strong> {selectedMatch?.name}</p>
                                <p><strong>Address:</strong> {selectedMatch?.address}</p>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="secondary" onClick={() => setSelectedMatch(null)}>Close</Button>
                            <Button asChild>
                                <a href={`tel:${selectedMatch?.phone}`}>Call Now</a>
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </main>
            <Footer />
        </div>
    );
};

export default Dashboard;
