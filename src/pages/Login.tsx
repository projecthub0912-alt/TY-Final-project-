import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth, db } from "@/services/firebase";
import { doc, getDoc } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";

import { Eye, EyeOff } from "lucide-react";

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [role, setRole] = useState<'user' | 'admin'>('user');
    const navigate = useNavigate();

    const { currentUser } = useAuth();

    useEffect(() => {
        if (currentUser) {
            // Already logged in, redirect based on role or just to dashboard
            // We can't know the DB role easily here without fetching, so default to dashboard
            // The dashboard itself can handle redirection if needed or just show the user view
            console.log("User already logged in, redirecting...", currentUser);
            navigate("/dashboard");
        }
    }, [currentUser, navigate]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Starting login process...");
        setLoading(true);

        try {
            console.log("Attempting signInWithEmailAndPassword...");
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            console.log("Sign in successful:", userCredential.user.uid);
            const user = userCredential.user;

            // Fetch user profile to check role
            console.log("Fetching user profile from Firestore...");
            const docRef = doc(db, "users", user.uid);
            const docSnap = await getDoc(docRef);
            console.log("Firestore snapshot received, exists:", docSnap.exists());

            if (docSnap.exists()) {
                const userData = docSnap.data();
                const dbRole = (userData.role || 'user').toLowerCase();
                toast.info(`Debug: Detected Role = ${dbRole}`);
                console.log("DB Role:", dbRole);

                if (role === 'admin' && dbRole !== 'admin') {
                    toast.error("Access Denied: This account is not an Admin account.");
                    await signOut(auth);
                    setLoading(false);
                    return;
                }

                toast.success(`Logged in successfully as ${dbRole.toUpperCase()}!`);

                if (dbRole === 'admin') {
                    navigate("/admin-dashboard");
                } else {
                    navigate("/dashboard");
                }
            } else {
                console.log("User document not found in Firestore. Creating or proceeding as default.");
                // Determine fallback based on some logic or just default to dashboard
                toast.success("Logged in successfully (No profile found)!");
                navigate("/dashboard");
            }

        } catch (error: any) {
            console.error("Login Error:", error);
            toast.error(error.message || "Failed to login");
        } finally {
            console.log("Login process finished (finally block).");
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Header />
            <main className="flex-1 flex items-center justify-center p-4">
                <Card className="w-full max-w-md">
                    <CardHeader>
                        <CardTitle>Welcome back</CardTitle>
                        <CardDescription>{role === 'user' ? 'Login to access your donation dashboard' : 'Login to organization dashboard'}</CardDescription>
                    </CardHeader>
                    <form onSubmit={handleLogin}>
                        <CardContent className="space-y-4">
                            {/* Role Selection */}
                            <div className="flex bg-muted p-1 rounded-lg">
                                <button
                                    type="button"
                                    className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${role === 'user' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:bg-background/50'}`}
                                    onClick={() => setRole('user')}
                                >
                                    User
                                </button>
                                <button
                                    type="button"
                                    className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${role === 'admin' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:bg-background/50'}`}
                                    onClick={() => setRole('admin')}
                                >
                                    Admin (NGO/Hospital)
                                </button>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password">Password</Label>
                                <div className="relative">
                                    <Input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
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
                        </CardContent>
                        <CardFooter className="flex flex-col gap-4">
                            <Button type="submit" className="w-full" disabled={loading}>
                                {loading ? "Logging in..." : "Login"}
                            </Button>

                        </CardFooter>
                    </form>
                </Card>
            </main>
            <Footer />
        </div>
    );
};

export default Login;
