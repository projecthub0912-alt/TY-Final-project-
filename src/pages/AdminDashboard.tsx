import { useEffect, useState } from 'react';
import { collection, getDocs, doc, updateDoc, query, orderBy, collectionGroup, getDoc, setDoc } from 'firebase/firestore';
import { db } from "@/services/firebase";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Check, X, MapPin, Activity, Users, HeartHandshake, Droplet, FileText } from 'lucide-react';
import { sendNotification } from "@/services/notifications";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

const AdminDashboard = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [matches, setMatches] = useState<any[]>([]);
    const [inventory, setInventory] = useState<Record<string, number>>({});
    const [savingInventory, setSavingInventory] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState<any>(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            // 1. Fetch Users
            const usersSnapshot = await getDocs(collection(db, "users"));
            const usersData = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setUsers(usersData);

            // 2. Fetch ALL History (using collectionGroup to get subcollections from all users)
            // This ensures we see requests created BEFORE we added the global 'requests' collection
            const historySnapshot = await getDocs(collectionGroup(db, "history"));

            const allRequests = historySnapshot.docs
                .map(doc => {
                    const data = doc.data() as any;
                    const uid = doc.ref.parent.parent?.id; // Get user ID from parent doc
                    const user = usersData.find(u => u.id === uid) as any;

                    // If user is deleted, we should probably ignore this request (orphaned data)
                    if (!user) return null;

                    return {
                        id: doc.id,
                        userId: uid,
                        ...data,
                        // Prioritize CURRENT User Profile data over historical form data
                        fullName: user.name || data.fullName || 'Unknown User',
                        userEmail: user.email || data.userEmail || 'No Email',
                        phone: user.phone || data.phone || 'N/A',
                        city: user.location?.address || data.city || 'Unknown Location',
                        bloodType: user.bloodGroup || data.bloodType || 'Unknown'
                    };
                })
                .filter(req => req !== null);

            // Sort by date desc
            allRequests.sort((a: any, b: any) => {
                const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(0);
                const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(0);
                return dateB - dateA;
            });

            setRequests(allRequests);

            // Fetch Inventory
            try {
                const invDoc = await getDoc(doc(db, "inventory", "global"));
                if (invDoc.exists()) {
                    setInventory(invDoc.data() as Record<string, number>);
                } else {
                    // Initialize with defaults if empty
                    setInventory({
                        "O+": 65, "O-": 15, "A+": 78, "A-": 42,
                        "B+": 55, "B-": 38, "AB+": 82, "AB-": 28
                    });
                }
            } catch (e) {
                console.error("Error fetching inventory", e);
            }

            // 3. Calculate Matches
            calculateMatches(allRequests, usersData);

        } catch (error) {
            console.error("Error fetching admin data:", error);
            toast.error("Failed to load admin data");
        } finally {
            setLoading(false);
        }
    };

    const calculateMatches = (allRequests: any[], allUsers: any[]) => {
        const donors = allRequests.filter(r => r.requestType === 'donate' && r.status === 'active');
        const receivers = allRequests.filter(r => r.requestType === 'receive' && r.status === 'active');
        const newMatches: any[] = [];

        receivers.forEach(receiver => {
            donors.forEach(donor => {
                // Strict organ match
                if (donor.organType === receiver.organType) {
                    // Blood compatibility
                    const isCompatible = checkBloodCompatibility(donor.bloodType, receiver.bloodType);

                    if (isCompatible) {
                        // usage of full user profile for location & contact info
                        const donorUser = allUsers.find(u => u.id === donor.userId);
                        const receiverUser = allUsers.find(u => u.id === receiver.userId);

                        let distance = null;
                        if (donorUser?.location && receiverUser?.location) {
                            distance = haversineDistance(
                                donorUser.location.lat, donorUser.location.lng,
                                receiverUser.location.lat, receiverUser.location.lng
                            );
                        }

                        newMatches.push({
                            id: `${donor.id}-${receiver.id}`,
                            organ: receiver.organType,
                            donor: donor, // Already contains merged profile data
                            receiver: receiver, // Already contains merged profile data
                            distance: distance,
                            score: 100 // Mock score
                        });
                    }
                }
            });
        });

        // Sort by distance (nearest first)
        newMatches.sort((a, b) => {
            if (a.distance === null) return 1;
            if (b.distance === null) return -1;
            return a.distance - b.distance;
        });

        setMatches(newMatches);
    };

    // Haversine formula to calculate distance
    const haversineDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
        const toRad = (x: number) => (x * Math.PI) / 180;
        const R = 6371; // Earth radius in km
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return parseFloat((R * c).toFixed(1)); // Return distance in km with 1 decimal
    };

    const checkBloodCompatibility = (donor: string, recipient: string) => {
        // Simple compatibility chart
        const matrix: any = {
            'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
            'O+': ['O+', 'A+', 'B+', 'AB+'],
            'A-': ['A-', 'A+', 'AB-', 'AB+'],
            'A+': ['A+', 'AB+'],
            'B-': ['B-', 'B+', 'AB-', 'AB+'],
            'B+': ['B+', 'AB+'],
            'AB-': ['AB-', 'AB+'],
            'AB+': ['AB+']
        };
        return matrix[donor]?.includes(recipient);
    };

    const handleApproveMatch = async (match: any) => {
        try {
            // Update Donor's History
            if (match.donor.userId && match.donor.id) {
                await updateDoc(doc(db, "users", match.donor.userId, "history", match.donor.id), {
                    status: 'matched',
                    matchedWith: {
                        name: match.receiver.fullName || match.receiver.userName || 'Matched Receiver',
                        phone: match.receiver.phone || 'N/A',
                        email: match.receiver.userEmail || match.receiver.email || 'N/A',
                        location: match.receiver.city || 'Unknown'
                    }
                });
            }

            // Update Receiver's History
            if (match.receiver.userId && match.receiver.id) {
                await updateDoc(doc(db, "users", match.receiver.userId, "history", match.receiver.id), {
                    status: 'matched',
                    matchedWith: {
                        name: match.donor.fullName || match.donor.userName || 'Matched Donor',
                        phone: match.donor.phone || 'N/A',
                        email: match.donor.userEmail || match.donor.email || 'N/A',
                        location: match.donor.city || 'Unknown'
                    }
                });
            }

            // Send In-App Notifications
            if (match.donor.userId) {
                await sendNotification(
                    match.donor.userId,
                    "Match Found!",
                    `You have been matched with a receiver for ${match.donor.organType}. Please check your dashboard for contact details.`,
                    'success'
                );
            }
            if (match.receiver.userId) {
                await sendNotification(
                    match.receiver.userId,
                    "Donor Found!",
                    `A match has been found for your ${match.receiver.organType} request! Please check your dashboard for contact details.`,
                    'success'
                );
            }

            // Open Email Client to notify them explicitly
            const subject = `Organ Match Found: ${match.donor.organType}`;
            const body = `Hello,\n\nA match has been approved.\n\nDonor: ${match.donor.fullName} (${match.donor.phone})\nReceiver: ${match.receiver.fullName} (${match.receiver.phone})\n\nPlease login to your dashboard to view full details.\n\nRegards,\nAdmin Team`;
            const mailtoLink = `mailto:${match.donor.userEmail},${match.receiver.userEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            window.open(mailtoLink, '_blank');


            toast.success("Match approved! Status updated and notifications sent.");
            fetchData(); // Refresh
        } catch (error) {
            console.error("Error approving match:", error);
            toast.error("Failed to approve match");
        }
    };

    const handleApproveRequest = async (request: any) => {
        if (!request.bloodType || request.organType !== 'Blood') {
            toast.error("Only blood requests affect inventory automatically.");
            return;
        }

        try {
            // Calculate new inventory value
            // Assume 1 donation = +10%, 1 request = -10% (or use request units)
            let change = 0;
            if (request.requestType === 'donate') {
                change = 10;
            } else {
                const units = request.unitsRequired ? parseInt(request.unitsRequired) : 1;
                change = -(units * 10);
            }

            const currentVal = inventory[request.bloodType] || 0;
            let newVal = currentVal + change;

            // Clamp value
            if (newVal > 100) newVal = 100;
            if (newVal < 0) newVal = 0;

            const newInventory = { ...inventory, [request.bloodType]: newVal };

            // 1. Update Inventory
            await setDoc(doc(db, "inventory", "global"), newInventory);
            setInventory(newInventory);

            // 2. Update Request Status
            // Check if it's in detailed history or global requests collection
            // We'll update the global 'requests' collection reference if we have the ID
            if (request.id) {
                // Try updating requests collection (if it exists there)
                // Note: The loop in fetchData pulls from HISTORY group. 
                // Updating history subcollection requires user ID.
                if (request.userId) {
                    await updateDoc(doc(db, "users", request.userId, "history", request.id), { status: 'fulfilled' });
                }

                // Also update global requests collection copy if it exists (best effort)
                try {
                    await updateDoc(doc(db, "requests", request.id), { status: 'fulfilled' });
                } catch (e) {
                    // Ignore if doc doesn't exist in 'requests' root
                }
            }

            // Send Notification
            if (request.userId) {
                await sendNotification(
                    request.userId,
                    "Request Fulfilled",
                    `Your request for ${request.organType} has been marked as fulfilled.`,
                    'success'
                );
            }

            toast.success(`Request fulfilled! Inventory update: ${request.bloodType} is now ${newVal}%`);
            fetchData();

        } catch (error) {
            console.error("Error approving request:", error);
            toast.error("Failed to approve request");
        }
    };

    const handleInventoryChange = (type: string, value: string) => {
        const val = parseInt(value);
        if (!isNaN(val) && val >= 0 && val <= 100) {
            setInventory(prev => ({ ...prev, [type]: val }));
        }
    };

    const saveInventory = async () => {
        try {
            setSavingInventory(true);
            await setDoc(doc(db, "inventory", "global"), inventory);
            toast.success("Blood inventory updated successfully!");
        } catch (error) {
            console.error("Error saving inventory:", error);
            toast.error("Failed to update inventory.");
        } finally {
            setSavingInventory(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Header />
            <main className="flex-1 p-8 container mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
                        <p className="text-muted-foreground mt-1">Manage users, requests, and organ matching.</p>
                    </div>
                    <Button onClick={fetchData} variant="outline" size="sm">
                        Refresh Data
                    </Button>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{users.length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Active Requests</CardTitle>
                            <Activity className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{requests.filter(r => r.status === 'active').length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Potential Matches</CardTitle>
                            <HeartHandshake className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{matches.length}</div>
                        </CardContent>
                    </Card>
                </div>

                <Tabs defaultValue="matches" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="matches">Matching Center</TabsTrigger>
                        <TabsTrigger value="requests">All Requests</TabsTrigger>
                        <TabsTrigger value="users">User Database</TabsTrigger>
                        <TabsTrigger value="inventory">Blood Inventory</TabsTrigger>
                    </TabsList>

                    <TabsContent value="inventory">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Droplet className="h-5 w-5 text-red-500" />
                                    Blood Bank Inventory Management
                                </CardTitle>
                                <CardDescription>
                                    Update the available percentage of blood units. This reflects in real-time on the home page.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
                                    {["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((type) => (
                                        <div key={type} className="space-y-2 border p-4 rounded-lg bg-card/50">
                                            <div className="flex justify-between items-center">
                                                <Label htmlFor={`inv-${type}`} className="text-lg font-bold text-primary">{type}</Label>
                                                <span className={`text-sm font-mono ${(inventory[type] || 0) < 20 ? 'text-red-500 font-bold' : 'text-muted-foreground'}`}>
                                                    {inventory[type] || 0}%
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Input
                                                    id={`inv-${type}`}
                                                    type="number"
                                                    min="0"
                                                    max="100"
                                                    value={inventory[type] ?? 0}
                                                    onChange={(e) => handleInventoryChange(type, e.target.value)}
                                                    className="w-full"
                                                />
                                            </div>
                                            {/* Visual Bar */}
                                            <div className="h-2 w-full bg-secondary rounded-full overflow-hidden mt-2">
                                                <div
                                                    className={`h-full transition-all duration-300 ${(inventory[type] || 0) < 20 ? 'bg-red-500' : 'bg-primary'}`}
                                                    style={{ width: `${inventory[type] || 0}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="flex justify-end">
                                    <Button onClick={saveInventory} disabled={savingInventory} size="lg">
                                        {savingInventory ? "Saving..." : "Update Inventory Publicly"}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="matches" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Automated Matches</CardTitle>
                                <CardDescription>Compatible Donors and Recipients based on Organ and Blood Group.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {matches.length === 0 ? (
                                    <div className="text-center py-8 text-muted-foreground">No matches found at the moment.</div>
                                ) : (
                                    <div className="space-y-4">
                                        {matches.map((match) => (
                                            <div key={match.id} className="flex flex-col md:flex-row items-center justify-between border p-4 rounded-lg bg-card hover:bg-muted/10 transition-colors">
                                                <div className="flex-1 space-y-2 md:space-y-0 md:space-x-8 flex flex-col md:flex-row items-center w-full">

                                                    {/* Donor Side */}
                                                    <div className="flex-1 text-center md:text-left">
                                                        <div className="flex items-center gap-2 justify-center md:justify-start">
                                                            <div className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">DONOR</div>
                                                            <h4 className="font-semibold">{match.donor.fullName || match.donor.userName}</h4>
                                                        </div>
                                                        <div className="text-sm text-muted-foreground mt-1 space-y-1">
                                                            <p>Organ: {match.donor.organType} | Blood: {match.donor.bloodType}</p>
                                                            <p><MapPin className="inline h-3 w-3 mr-1" /> {match.donor.city || 'Unknown'}</p>
                                                            <p className="text-xs">📞 {match.donor.phone || 'N/A'}</p>
                                                            <p className="text-xs">✉️ {match.donor.userEmail || match.donor.email}</p>
                                                        </div>
                                                    </div>

                                                    {/* Connector */}
                                                    <div className="text-muted-foreground px-4 flex flex-col items-center">
                                                        <HeartHandshake className="h-6 w-6 text-primary mb-1" />
                                                        {match.distance !== null ? (
                                                            <Badge variant="outline" className="text-xs whitespace-nowrap">
                                                                {match.distance} km apart
                                                            </Badge>
                                                        ) : (
                                                            <span className="text-xs text-muted-foreground">Dist. Unknown</span>
                                                        )}
                                                    </div>

                                                    {/* Receiver Side */}
                                                    <div className="flex-1 text-center md:text-right">
                                                        <div className="flex items-center gap-2 justify-center md:justify-end">
                                                            <div className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-bold">RECEIVER</div>
                                                            <h4 className="font-semibold">{match.receiver.fullName || match.receiver.userName}</h4>
                                                        </div>
                                                        <div className="text-sm text-muted-foreground mt-1 space-y-1">
                                                            <p>Organ: {match.receiver.organType} | Blood: {match.receiver.bloodType}</p>
                                                            <p><MapPin className="inline h-3 w-3 mr-1" /> {match.receiver.city || 'Unknown'}</p>
                                                            <p className="text-xs">📞 {match.receiver.phone || 'N/A'}</p>
                                                            <p className="text-xs">✉️ {match.receiver.userEmail || match.receiver.email}</p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="mt-4 md:mt-0 md:ml-6 flex items-center gap-2">
                                                    <Button size="sm" onClick={() => handleApproveMatch(match)}>
                                                        <Check className="h-4 w-4 mr-1" /> Approve
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="requests">
                        <Card>
                            <CardHeader>
                                <CardTitle>Request Repository</CardTitle>
                                <CardDescription>Comprehensive list of all donation and receipt requests.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Type</TableHead>
                                            <TableHead>Name</TableHead>
                                            <TableHead>Organ</TableHead>
                                            <TableHead>Blood</TableHead>
                                            <TableHead>Phone</TableHead>
                                            <TableHead>Location</TableHead>
                                            <TableHead>Documents</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Action</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {requests.map((r) => (
                                            <TableRow key={r.id}>
                                                <TableCell>
                                                    <Badge variant={r.requestType === 'donate' ? "default" : "secondary"}>
                                                        {r.requestType === 'donate' ? 'Donate' : 'Receive'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <button
                                                        onClick={() => setSelectedRequest(r)}
                                                        className="font-semibold text-primary hover:underline text-left"
                                                    >
                                                        {r.fullName || r.userName}
                                                    </button>
                                                </TableCell>
                                                <TableCell>{r.organType}</TableCell>
                                                <TableCell>{r.bloodType}</TableCell>
                                                <TableCell>{r.phone}</TableCell>
                                                <TableCell>{r.city}</TableCell>
                                                <TableCell>
                                                    {r.documentUrls && r.documentUrls.length > 0 ? (
                                                        <a
                                                            href={r.documentUrls[0]}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="flex items-center text-blue-600 hover:underline text-xs"
                                                        >
                                                            <FileText className="h-3 w-3 mr-1" /> View Doc
                                                        </a>
                                                    ) : (
                                                        <span className="text-muted-foreground text-xs">None</span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className={
                                                        r.status === 'fulfilled' ? 'bg-green-50 text-green-700 border-green-200' :
                                                            r.status === 'matched' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                                                r.status === 'active' ? 'bg-blue-50 text-blue-700 border-blue-200' : ''
                                                    }>
                                                        {r.status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    {r.status !== 'fulfilled' && r.status !== 'matched' && r.organType === 'Blood' && (
                                                        <Button
                                                            size="sm"
                                                            variant="default"
                                                            className="bg-green-600 hover:bg-green-700 h-8 text-xs"
                                                            onClick={() => handleApproveRequest(r)}
                                                        >
                                                            {r.requestType === 'donate' ? 'Accept Stock' : 'Fulfill'}
                                                        </Button>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="users">
                        <Card>
                            <CardHeader>
                                <CardTitle>User Directory</CardTitle>
                                <CardDescription>All registered users and their profile details.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Name</TableHead>
                                            <TableHead>Email</TableHead>
                                            <TableHead>Role</TableHead>
                                            <TableHead>Type</TableHead>
                                            <TableHead>Phone</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {users.map((u) => (
                                            <TableRow key={u.id}>
                                                <TableCell className="font-medium">{u.name}</TableCell>
                                                <TableCell>{u.email}</TableCell>
                                                <TableCell>
                                                    <Badge variant={u.role === 'admin' ? "destructive" : "outline"}>
                                                        {u.role || 'user'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>{u.userType}</TableCell>
                                                <TableCell>{u.phone}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
                <Dialog open={!!selectedRequest} onOpenChange={(open) => !open && setSelectedRequest(null)}>
                    <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                            <DialogTitle>Full Request Details</DialogTitle>
                            <DialogDescription>
                                Detailed information submitted by the user.
                            </DialogDescription>
                        </DialogHeader>
                        {selectedRequest && (
                            <div className="grid md:grid-cols-2 gap-6 py-4">
                                <div className="space-y-4">
                                    <h3 className="font-bold text-lg border-b pb-2">Applicant Info</h3>
                                    <div className="grid grid-cols-1 gap-2 text-sm">
                                        <div className="flex flex-col"><span className="text-muted-foreground">Full Name</span> <span className="font-medium">{selectedRequest.fullName || selectedRequest.userName}</span></div>
                                        <div className="flex flex-col"><span className="text-muted-foreground">Email</span> <span className="font-medium">{selectedRequest.userEmail}</span></div>
                                        <div className="flex flex-col"><span className="text-muted-foreground">Phone</span> <span className="font-medium">{selectedRequest.phone}</span></div>
                                        <div className="flex flex-col"><span className="text-muted-foreground">Address</span> <span className="font-medium">{selectedRequest.address || selectedRequest.city}</span></div>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <h3 className="font-bold text-lg border-b pb-2">Medical / Request Info</h3>
                                    <div className="grid grid-cols-1 gap-2 text-sm">
                                        <div className="flex flex-col"><span className="text-muted-foreground">Request Type</span> <span className="capitalize">{selectedRequest.requestType}</span></div>
                                        <div className="flex flex-col"><span className="text-muted-foreground">Organ/Tissue</span> <span className="font-medium">{selectedRequest.organType}</span></div>
                                        <div className="flex flex-col"><span className="text-muted-foreground">Blood Group</span> <span className="font-medium">{selectedRequest.bloodType}</span></div>
                                        <div className="flex flex-col"><span className="text-muted-foreground">Age</span> <span className="font-medium">{selectedRequest.age || 'N/A'}</span></div>
                                        <div className="flex flex-col"><span className="text-muted-foreground">Gender</span> <span className="font-medium">{selectedRequest.gender || 'N/A'}</span></div>
                                        <div className="flex flex-col"><span className="text-muted-foreground">Status</span> <span className="font-medium">{selectedRequest.status}</span></div>
                                        <div className="flex flex-col"><span className="text-muted-foreground">Submitted On</span> <span className="font-medium">{selectedRequest.createdAt?.seconds ? new Date(selectedRequest.createdAt.seconds * 1000).toLocaleString() : 'N/A'}</span></div>
                                        {selectedRequest.unitsRequired && <div className="flex flex-col"><span className="text-muted-foreground">Units Required</span> <span className="font-medium">{selectedRequest.unitsRequired}</span></div>}
                                        {selectedRequest.urgency && <div className="flex flex-col"><span className="text-muted-foreground">Urgency</span> <span className="font-medium">{selectedRequest.urgency}</span></div>}
                                    </div>
                                </div>

                                <div className="md:col-span-2 space-y-2 border-t pt-4">
                                    <h3 className="font-bold text-lg">Medical History & Conditions</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm bg-muted/30 p-4 rounded-lg border">
                                        <div className="flex flex-col">
                                            <span className="text-muted-foreground mb-1">Diseases / Conditions</span>
                                            <span className="font-medium text-base">{selectedRequest.diseases || selectedRequest.conditions || selectedRequest.medicalHistory || 'None Reported'}</span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-muted-foreground mb-1">Current Medication</span>
                                            <span className="font-medium">{selectedRequest.medication || 'None'}</span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-muted-foreground mb-1">Weight</span>
                                            <span className="font-medium">{selectedRequest.weight ? `${selectedRequest.weight} kg` : 'N/A'}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="md:col-span-2 space-y-2 border-t pt-4">
                                    <h3 className="font-bold text-sm text-muted-foreground">All Form Data (Complete Record)</h3>
                                    <div className="bg-muted p-4 rounded-md text-xs font-mono overflow-auto max-h-40">
                                        <pre>{JSON.stringify(selectedRequest, (key, value) => {
                                            if (key === 'userId' || key === 'id' || key.startsWith('_')) return undefined;
                                            return value;
                                        }, 2)}</pre>
                                    </div>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </main>
            <Footer />
        </div>
    );
};

export default AdminDashboard;
