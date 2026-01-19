import { useState, FormEvent, ChangeEvent } from 'react';
import { useAuth } from "@/contexts/AuthContext";
import { db, storage } from "@/services/firebase";
import { collection, addDoc, serverTimestamp, doc, setDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { toast } from "sonner";
import { useNavigate } from 'react-router-dom';

const BloodDonationForm = () => {
    const navigate = useNavigate();
    const [selectedType, setSelectedType] = useState<'donate' | 'receive' | ''>('');
    const [medication, setMedication] = useState<'yes' | 'no' | ''>('');
    const [agreed, setAgreed] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [conditions, setConditions] = useState<string[]>([]);


    const handleConditionChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { value, checked } = e.target;
        if (value === 'none') {
            if (checked) {
                setConditions(['none']);
            } else {
                setConditions([]);
            }
        } else {
            if (checked) {
                setConditions(prev => [...prev.filter(c => c !== 'none'), value]);
            } else {
                setConditions(prev => prev.filter(c => c !== value));
            }
        }
    };

    const isConditionChecked = (value: string) => conditions.includes(value);

    const { currentUser } = useAuth(); // Get current user

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!currentUser) {
            toast.error("You must be logged in to submit a request.");
            return;
        }
        if (!selectedType) {
            toast.error('Please select whether you want to donate or receive blood');
            return;
        }
        if (!agreed) {
            toast.error('Please agree to the terms and conditions');
            return;
        }

        setIsSubmitting(true);

        try {
            const form = e.target as HTMLFormElement;
            const formDataObj = new FormData(form);
            const data: any = Object.fromEntries(formDataObj.entries());

            // Handle File Uploads
            const documentUrls: string[] = [];
            const fileInput = form.querySelector('input[type="file"]') as HTMLInputElement;

            if (fileInput && fileInput.files && fileInput.files.length > 0) {
                const files = Array.from(fileInput.files);

                for (const file of files) {
                    try {
                        const fileRef = ref(storage, `medical_documents/${currentUser.uid}/${Date.now()}_${file.name}`);
                        const snapshot = await uploadBytes(fileRef, file);
                        const url = await getDownloadURL(snapshot.ref);
                        documentUrls.push(url);
                    } catch (uploadError) {
                        console.error("Error uploading file:", uploadError);
                        toast.error(`Failed to upload ${file.name}`);
                    }
                }
            }

            // Remove 'documents' field as we process it manually
            if (data.documents) {
                delete data.documents;
            }

            // Add document URLs to data
            data.documentUrls = documentUrls;

            // Add manual state fields
            data.requestType = selectedType;
            data.medication = medication;
            data.conditions = conditions;
            data.createdAt = serverTimestamp();
            data.status = 'active'; // Default status

            console.log("Saving data:", data);

            // Save to Firestore subcollection 'history' for the user
            await addDoc(collection(db, "users", currentUser.uid, "history"), data);

            // Save to global 'requests' collection for ADMIM DASHBOARD
            const globalRequestData = {
                ...data,
                userId: currentUser.uid,
                userEmail: currentUser.email,
                userName: data.fullName // captured from form
            };
            await addDoc(collection(db, "requests"), globalRequestData);

            // Also update the main profile data
            const profileUpdate = {
                userType: selectedType === 'donate' ? 'donor' : 'receiver',
                organType: data.organType || 'Blood',
                bloodGroup: data.bloodType || '',
                phone: data.phone || ''
            };

            await setDoc(doc(db, "users", currentUser.uid), profileUpdate, { merge: true });

            toast.success(`Form submitted successfully as ${selectedType === 'donate' ? 'Donor' : 'Recipient'}!`, {
                description: "Thank you for using DonateLife. Your request has been logged."
            });

            // Optional: navigate back or reset
            navigate('/dashboard');

        } catch (error: any) {
            console.error("Error submitting form:", error);
            const msg = error.code === 'permission-denied' ? 'Permission denied. Check security rules.' : error.message;
            toast.error(`Failed to submit form: ${msg}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col font-sans">
            <Header />
            <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100">
                <div className="bg-white min-h-screen">
                    {/* Header Section */}
                    <div className="bg-gradient-to-b from-[#c1121f] to-[#f94144] py-12 px-6 md:px-10 text-white text-center shadow-lg">
                        <div className="w-24 h-24 mx-auto mb-6 bg-white/20 rounded-full flex items-center justify-center text-5xl">
                            🩸
                        </div>
                        <h1 className="text-3xl md:text-4xl font-bold mb-3">Blood & Organ Donation Form</h1>
                        <p className="text-base md:text-lg opacity-95 leading-relaxed mb-10 max-w-2xl mx-auto">
                            Help save lives by donating organs/blood or request in times of emergency
                        </p>

                        <div className="text-lg font-semibold mb-5">I want to <span className="text-red-200">*</span></div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-3xl mx-auto">
                            <div
                                className={`
                                    border-2 rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 backdrop-blur-md
                                    ${selectedType === 'donate'
                                        ? 'border-white bg-white text-[#c1121f] shadow-xl transform -translate-y-1'
                                        : 'border-white/30 bg-white/10 hover:border-white/80 hover:-translate-y-1 hover:bg-white/15'
                                    }
                                `}
                                onClick={() => setSelectedType('donate')}
                            >
                                <div className="text-4xl mb-3">❤</div>
                                <div className={`text-lg font-bold mb-1 ${selectedType === 'donate' ? 'text-[#c1121f]' : ''}`}>Donate</div>
                                <div className={`text-sm opacity-80 ${selectedType === 'donate' && 'text-[#c1121f]'}`}>Register as a donor</div>
                            </div>

                            <div
                                className={`
                                    border-2 rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 backdrop-blur-md
                                    ${selectedType === 'receive'
                                        ? 'border-white bg-white text-[#c1121f] shadow-xl transform -translate-y-1'
                                        : 'border-white/30 bg-white/10 hover:border-white/80 hover:-translate-y-1 hover:bg-white/15'
                                    }
                                `}
                                onClick={() => setSelectedType('receive')}
                            >
                                <div className="text-4xl mb-3">🆘</div>
                                <div className={`text-lg font-bold mb-1 ${selectedType === 'receive' ? 'text-[#c1121f]' : ''}`}>Request</div>
                                <div className={`text-sm opacity-80 ${selectedType === 'receive' && 'text-[#c1121f]'}`}>Find donors urgently</div>
                            </div>
                        </div>
                    </div>

                    {/* Form Body */}
                    <form className="py-12 px-6 md:px-16 bg-zinc-50 max-w-7xl mx-auto" id="bloodForm" onSubmit={handleSubmit}>

                        {/* Personal Information Section */}
                        <div className={`transition-all duration-500 ease-in-out ${selectedType ? 'opacity-100 translate-y-0' : 'hidden opacity-0 translate-y-10'}`}>
                            <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-red-100">
                                <h2 className="text-xl font-semibold text-gray-800">📋 Personal Information</h2>
                            </div>

                            <div className="mb-6">
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name <span className="text-red-600">*</span></label>
                                <input type="text" name="fullName" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#c1121f] focus:ring-4 focus:ring-[#c1121f]/10 bg-white transition-all" placeholder="Enter your full name" required />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Age <span className="text-red-600">*</span></label>
                                    <input type="number" name="age" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#c1121f] focus:ring-4 focus:ring-[#c1121f]/10 bg-white transition-all" placeholder="Age" min="18" max="65" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Gender <span className="text-red-600">*</span></label>
                                    <select className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#c1121f] focus:ring-4 focus:ring-[#c1121f]/10 bg-white transition-all" name="gender" required>
                                        <option value="">Select</option>
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number <span className="text-red-600">*</span></label>
                                    <input type="tel" name="phone" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#c1121f] focus:ring-4 focus:ring-[#c1121f]/10 bg-white transition-all" placeholder="+91 9876543210" required />
                                </div>
                            </div>

                            <div className="mb-6">
                                <label className="block text-sm font-semibold text-gray-700 mb-2">What do you want to {selectedType === 'donate' ? 'donate' : 'receive'}? <span className="text-red-600">*</span></label>
                                <select className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#c1121f] focus:ring-4 focus:ring-[#c1121f]/10 bg-white transition-all" name="organType" required>
                                    <option value="Blood">Blood</option>
                                    <option value="Heart">Heart</option>
                                    <option value="Kidney">Kidney</option>
                                    <option value="Liver">Liver</option>
                                    <option value="Lungs">Lungs</option>
                                    <option value="Pancreas">Pancreas</option>
                                    <option value="Cornea">Cornea</option>
                                </select>
                            </div>

                            <div className="mb-6">
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Blood Group <span className="text-red-600">*</span></label>
                                <div className="grid grid-cols-4 sm:grid-cols-8 gap-3 mt-3">
                                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => (
                                        <div className="relative group" key={bg}>
                                            <input type="radio" id={bg.toLowerCase()} name="bloodType" value={bg} required className="peer absolute opacity-0 w-full h-full cursor-pointer z-10" />
                                            <label htmlFor={bg.toLowerCase()} className="block py-4 border-2 border-gray-200 rounded-xl text-center font-semibold text-gray-600 cursor-pointer transition-all bg-white peer-checked:bg-[#dc2626] peer-checked:text-white peer-checked:border-[#dc2626] peer-checked:scale-105 peer-checked:shadow-lg hover:border-[#f94144] hover:-translate-y-0.5">
                                                {bg}
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex items-center gap-3 mb-6 mt-10 pb-3 border-b-2 border-red-100">
                                <h2 className="text-xl font-semibold text-gray-800">📞 Contact Information</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address <span className="text-red-600">*</span></label>
                                    <input type="email" name="email" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#c1121f] focus:ring-4 focus:ring-[#c1121f]/10 bg-white transition-all" placeholder="your.email@example.com" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">City <span className="text-red-600">*</span></label>
                                    <input type="text" name="city" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#c1121f] focus:ring-4 focus:ring-[#c1121f]/10 bg-white transition-all" placeholder="City" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Pin Code <span className="text-red-600">*</span></label>
                                    <input type="text" name="pinCode" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#c1121f] focus:ring-4 focus:ring-[#c1121f]/10 bg-white transition-all" placeholder="Pin Code" maxLength={6} required />
                                </div>
                            </div>

                            <div className="mb-6">
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Address <span className="text-red-600">*</span></label>
                                <textarea name="address" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#c1121f] focus:ring-4 focus:ring-[#c1121f]/10 bg-white transition-all min-h-[110px] resize-y" placeholder="Enter your complete address" required></textarea>
                            </div>
                        </div>

                        {/* Donor Specific Section */}
                        {selectedType === 'donate' && (
                            <div className="animate-fade-in transition-all duration-500">
                                <div className="flex items-center gap-3 mb-6 mt-10 pb-3 border-b-2 border-red-100">
                                    <h2 className="text-xl font-semibold text-gray-800">🩺 Health Information</h2>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Weight (in kg) <span className="text-red-600">*</span></label>
                                        <input type="number" name="weight" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#c1121f] focus:ring-4 focus:ring-[#c1121f]/10 bg-white transition-all" placeholder="Enter your weight" min="45" required={selectedType === 'donate'} />
                                        <p className="text-xs text-gray-500 mt-1.5">Minimum weight requirement: 45 kg</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">When did you last donate blood?</label>
                                        <input type="date" name="lastDonationDate" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#c1121f] focus:ring-4 focus:ring-[#c1121f]/10 bg-white transition-all" />
                                        <p className="text-xs text-gray-500 mt-1.5">Leave blank if you've never donated before</p>
                                    </div>
                                </div>

                                <div className="mb-6">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Do you have any of the following conditions? <span className="text-red-600">*</span></label>
                                    <div className="flex flex-wrap gap-4 mt-3">
                                        {[
                                            { id: 'diabetes', label: 'Diabetes' },
                                            { id: 'heartDisease', label: 'Heart Disease' },
                                            { id: 'highBP', label: 'High Blood Pressure' },
                                            { id: 'hiv', label: 'HIV/AIDS' },
                                            { id: 'hepatitis', label: 'Hepatitis' },
                                            { id: 'cancer', label: 'Cancer' },
                                            { id: 'none', label: 'None of the above' }
                                        ].map(cond => (
                                            <div className={`flex items-center gap-2.5 px-5 py-3 border-2 border-gray-200 rounded-xl cursor-pointer transition-all bg-white hover:border-[#c1121f] hover:bg-red-50 ${isConditionChecked(cond.id) ? 'border-[#c1121f] bg-red-50' : ''}`} key={cond.id}>
                                                <input
                                                    type="checkbox"
                                                    id={cond.id}
                                                    name="conditions"
                                                    value={cond.id}
                                                    checked={isConditionChecked(cond.id)}
                                                    onChange={handleConditionChange}
                                                    className="w-5 h-5 accent-[#dc2626] cursor-pointer"
                                                />
                                                <label htmlFor={cond.id} className="text-sm text-gray-600 cursor-pointer">{cond.label}</label>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="mb-6">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Are you currently taking any medication? <span className="text-red-600">*</span></label>
                                    <div className="flex flex-wrap gap-4 mt-3">
                                        <div className={`flex items-center gap-2.5 px-5 py-3 border-2 border-gray-200 rounded-xl cursor-pointer transition-all bg-white hover:border-[#c1121f] hover:bg-red-50 ${medication === 'yes' ? 'border-[#c1121f] bg-red-50' : ''}`}>
                                            <input
                                                type="radio"
                                                id="medYes"
                                                name="medication"
                                                value="yes"
                                                onChange={() => setMedication('yes')}
                                                checked={medication === 'yes'}
                                                required={selectedType === 'donate'}
                                                className="w-5 h-5 accent-[#dc2626] cursor-pointer"
                                            />
                                            <label htmlFor="medYes" className="text-sm text-gray-600 cursor-pointer">Yes</label>
                                        </div>
                                        <div className={`flex items-center gap-2.5 px-5 py-3 border-2 border-gray-200 rounded-xl cursor-pointer transition-all bg-white hover:border-[#c1121f] hover:bg-red-50 ${medication === 'no' ? 'border-[#c1121f] bg-red-50' : ''}`}>
                                            <input
                                                type="radio"
                                                id="medNo"
                                                name="medication"
                                                value="no"
                                                onChange={() => setMedication('no')}
                                                checked={medication === 'no'}
                                                required={selectedType === 'donate'}
                                                className="w-5 h-5 accent-[#dc2626] cursor-pointer"
                                            />
                                            <label htmlFor="medNo" className="text-sm text-gray-600 cursor-pointer">No</label>
                                        </div>
                                    </div>
                                </div>

                                {medication === 'yes' && (
                                    <div className="mb-6 animate-fade-in">
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Please specify the medication</label>
                                        <textarea name="medicationDetails" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#c1121f] focus:ring-4 focus:ring-[#c1121f]/10 bg-white transition-all min-h-[110px] resize-y" placeholder="List the medications you are currently taking"></textarea>
                                    </div>
                                )}

                                <div className="bg-blue-50 border-l-4 border-blue-500 p-5 rounded-xl my-6 text-sm text-blue-800 leading-relaxed">
                                    <strong>📌 Eligibility Criteria:</strong><br />
                                    • Age: 18-65 years<br />• Weight: Minimum 45 kg<br />• Must be in good health<br />• No major illness or surgery in the last 6 months<br />• Minimum 3 months gap between donations
                                </div>
                            </div>
                        )}

                        {/* Receiver Specific Section */}
                        {selectedType === 'receive' && (
                            <div className="animate-fade-in transition-all duration-500">
                                <div className="flex items-center gap-3 mb-6 mt-10 pb-3 border-b-2 border-red-100">
                                    <h2 className="text-xl font-semibold text-gray-800">🏥 Request Details</h2>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Patient Name <span className="text-red-600">*</span></label>
                                        <input type="text" name="patientName" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#c1121f] focus:ring-4 focus:ring-[#c1121f]/10 bg-white transition-all" placeholder="Enter patient's name" required={selectedType === 'receive'} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Relation with Patient <span className="text-red-600">*</span></label>
                                        <select className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#c1121f] focus:ring-4 focus:ring-[#c1121f]/10 bg-white transition-all" name="relationship" required={selectedType === 'receive'}>
                                            <option value="">Select</option>
                                            <option value="self">Self</option>
                                            <option value="father">Father</option>
                                            <option value="mother">Mother</option>
                                            <option value="spouse">Spouse</option>
                                            <option value="sibling">Sibling</option>
                                            <option value="child">Child</option>
                                            <option value="relative">Other Relative</option>
                                            <option value="friend">Friend</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="mb-6">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Hospital Name <span className="text-red-600">*</span></label>
                                    <input type="text" name="hospitalName" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#c1121f] focus:ring-4 focus:ring-[#c1121f]/10 bg-white transition-all" placeholder="Enter hospital name" required={selectedType === 'receive'} />
                                </div>

                                <div className="mb-6">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Hospital Address <span className="text-red-600">*</span></label>
                                    <textarea name="hospitalAddress" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#c1121f] focus:ring-4 focus:ring-[#c1121f]/10 bg-white transition-all min-h-[110px] resize-y" placeholder="Enter complete hospital address" required={selectedType === 'receive'}></textarea>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Units Required <span className="text-red-600">*</span></label>
                                        <input type="number" name="unitsRequired" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#c1121f] focus:ring-4 focus:ring-[#c1121f]/10 bg-white transition-all" placeholder="Number of units" min="1" required={selectedType === 'receive'} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Required By <span className="text-red-600">*</span></label>
                                        <input type="date" name="requiredBy" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#c1121f] focus:ring-4 focus:ring-[#c1121f]/10 bg-white transition-all" required={selectedType === 'receive'} />
                                    </div>
                                </div>

                                <div className="mb-6">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Urgency Level <span className="text-red-600">*</span></label>
                                    <div className="flex flex-wrap gap-4 mt-3">
                                        {[
                                            { id: 'critical', label: '🔴 Critical (Within 24 hours)' },
                                            { id: 'urgent', label: '🟠 Urgent (Within 3 days)' },
                                            { id: 'normal', label: '🟢 Normal (Within a week)' }
                                        ].map(urgency => (
                                            <div className="flex items-center gap-2.5 px-5 py-3 border-2 border-gray-200 rounded-xl cursor-pointer transition-all bg-white hover:border-[#c1121f] hover:bg-red-50" key={urgency.id}>
                                                <input type="radio" id={urgency.id} name="urgency" value={urgency.id} required={selectedType === 'receive'} className="w-5 h-5 accent-[#dc2626] cursor-pointer" />
                                                <label htmlFor={urgency.id} className="text-sm text-gray-600 cursor-pointer">{urgency.label}</label>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="mb-6">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Reason for Blood Requirement <span className="text-red-600">*</span></label>
                                    <textarea name="reason" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#c1121f] focus:ring-4 focus:ring-[#c1121f]/10 bg-white transition-all min-h-[110px] resize-y" placeholder="Briefly describe the reason (e.g., surgery, accident, medical condition)" required={selectedType === 'receive'}></textarea>
                                </div>

                                <div className="bg-yellow-50 border-left-4 border-yellow-500 p-5 rounded-xl my-6 text-sm text-yellow-800 leading-relaxed border-l-4">
                                    <strong>⚠ Important:</strong><br />• Ensure all details are accurate<br />• Keep your phone accessible for donor calls<br />• Have the hospital's blood bank contact ready<br />• Upload medical documents if available
                                </div>

                                <div className="mb-6">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Upload Medical Documents (Optional)</label>
                                    <input type="file" name="documents" className="w-full px-4 py-3.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#c1121f] focus:ring-4 focus:ring-[#c1121f]/10 bg-white transition-all" accept=".pdf,.jpg,.jpeg,.png" multiple />
                                    <p className="text-xs text-gray-500 mt-1.5">You can upload prescription, doctor's note, or any relevant medical documents</p>
                                </div>
                            </div>
                        )}

                        {/* Consent Section */}
                        <div className={`transition-all duration-500 ${selectedType ? 'opacity-100 translate-y-0' : 'hidden opacity-0 translate-y-10'}`}>
                            <div className="flex items-center gap-3 mb-6 mt-10 pb-3 border-b-2 border-red-100">
                                <h2 className="text-xl font-semibold text-gray-800">✅ Declaration & Consent</h2>
                            </div>

                            <div className="bg-white p-6 rounded-2xl border-2 border-gray-200 mb-8">
                                <div className="space-y-4 mb-6">
                                    <div className="flex gap-3 text-sm text-gray-600 leading-relaxed">
                                        <span>✓</span>
                                        <p>I hereby declare that all the information provided above is true and accurate to the best of my knowledge.</p>
                                    </div>
                                    <div className="flex gap-3 text-sm text-gray-600 leading-relaxed">
                                        <span>✓</span>
                                        <p>I understand that providing false information may result in serious consequences.</p>
                                    </div>
                                    <div className="flex gap-3 text-sm text-gray-600 leading-relaxed">
                                        <span>✓</span>
                                        <p>I consent to the collection, storage, and use of my personal information for blood donation/request purposes.</p>
                                    </div>
                                    <div className="flex gap-3 text-sm text-gray-600 leading-relaxed">
                                        <span>✓</span>
                                        <p>I agree to be contacted by registered donors/recipients via phone, SMS, or email.</p>
                                    </div>
                                    {selectedType === 'donate' && (
                                        <div className="flex gap-3 text-sm text-gray-600 leading-relaxed">
                                            <span>✓</span>
                                            <p>I am voluntarily donating blood and understand the donation process and its minimal risks.</p>
                                        </div>
                                    )}
                                    {selectedType === 'receive' && (
                                        <div className="flex gap-3 text-sm text-gray-600 leading-relaxed">
                                            <span>✓</span>
                                            <p>I understand that DonateLife is a platform to connect donors and recipients, and does not guarantee blood availability.</p>
                                        </div>
                                    )}
                                </div>

                                <div className="bg-gray-50 p-5 rounded-xl border-2 border-gray-200 flex items-start gap-3">
                                    <input
                                        type="checkbox"
                                        id="agreeTerms"
                                        checked={agreed}
                                        onChange={(e) => setAgreed(e.target.checked)}
                                        required
                                        className="mt-1 w-5 h-5 accent-[#dc2626] cursor-pointer"
                                    />
                                    <label htmlFor="agreeTerms" className="text-sm font-medium text-gray-800 cursor-pointer select-none">I have read and agree to the terms and conditions, and the privacy policy <span className="text-red-600">*</span></label>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="w-full py-4 bg-gradient-to-r from-[#c1121f] to-[#f94144] text-white rounded-xl text-lg font-bold shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                                disabled={!agreed || isSubmitting}
                            >
                                {isSubmitting ? 'Submitting...' : 'Submit Form'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default BloodDonationForm;
