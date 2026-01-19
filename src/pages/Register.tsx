import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "@/services/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

import { Eye, EyeOff } from "lucide-react";

const Register = () => {
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
        name: "",
        bloodGroup: "",
        organType: "",
        userType: "donor" as "donor" | "receiver", // Default type
        phone: ""
    });
    const [role, setRole] = useState<'user' | 'admin'>('user');

    const handleChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {


            // Mock location for now - in a real app, use Geolocation API
            const location = { lat: 0, lng: 0 };
            if (navigator.geolocation) {
                try {
                    const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
                        navigator.geolocation.getCurrentPosition(resolve, reject);
                    });
                    location.lat = pos.coords.latitude;
                    location.lng = pos.coords.longitude;
                } catch (e) {
                    console.warn("Location access denied, defaulting to 0,0");
                }
            }

            await registerUser(formData.email, formData.password, {
                name: formData.name,
                bloodGroup: formData.bloodGroup,
                organType: formData.organType,
                userType: formData.userType,
                location,
                phone: formData.phone,
                role: role
            });

            toast.success("Account created successfully!");
            if (role === 'admin') {
                navigate("/admin-dashboard");
            } else {
                navigate("/dashboard");
            }
        } catch (error: any) {
            toast.error(error.message || "Failed to register");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Header />
            <main className="flex-1 flex items-center justify-center p-4 py-8">
                <Card className="w-full max-w-md">
                    <CardHeader>
                        <CardTitle>Create an Account</CardTitle>
                        <CardDescription>Join the donation network as a donor or receiver</CardDescription>
                    </CardHeader>
                    <form onSubmit={handleRegister}>
                        <CardContent className="space-y-4">
                            {/* Role Selection */}
                            <div className="flex bg-muted p-1 rounded-lg">
                                <button
                                    type="button"
                                    className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${role === 'user' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:bg-background/50'}`}
                                    onClick={() => setRole('user')}
                                >
                                    User (Donor/Receiver)
                                </button>
                                <button
                                    type="button"
                                    className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${role === 'admin' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:bg-background/50'}`}
                                    onClick={() => setRole('admin')}
                                >
                                    Admin (Pre-registry/NGO)
                                </button>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="name">{role === 'user' ? 'Full Name' : 'Organization Name'}</Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) => handleChange("name", e.target.value)}
                                    placeholder={role === 'user' ? "John Doe" : "City Hospital / Hope NGO"}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => handleChange("email", e.target.value)}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password">Password</Label>
                                <div className="relative">
                                    <Input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        value={formData.password}
                                        onChange={(e) => handleChange("password", e.target.value)}
                                        required
                                        className="pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    >
                                        {showPassword ? (
                                            <EyeOff className="h-4 w-4" />
                                        ) : (
                                            <Eye className="h-4 w-4" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                {role === 'user' && (
                                    <div className="space-y-2">
                                        <Label>User Type</Label>
                                        <Select value={formData.userType} onValueChange={(val) => handleChange("userType", val)}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select Type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="donor">Donor</SelectItem>
                                                <SelectItem value="receiver">Receiver</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                )}
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Phone</Label>
                                    <Input
                                        id="phone"
                                        value={formData.phone}
                                        onChange={(e) => handleChange("phone", e.target.value)}
                                        placeholder="+91..."
                                    />
                                </div>
                            </div>



                        </CardContent>
                        <CardFooter className="flex flex-col gap-4">
                            <Button type="submit" className="w-full" disabled={loading}>
                                {loading ? "Creating Account..." : "Register"}
                            </Button>
                            <div className="text-sm text-center text-muted-foreground">
                                Already have an account?{" "}
                                <Link to="/login" className="text-primary hover:underline">
                                    Login
                                </Link>
                            </div>
                        </CardFooter>
                    </form>
                </Card>
            </main>
            <Footer />
        </div>
    );
};

export default Register;
