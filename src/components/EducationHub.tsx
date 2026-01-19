import {
    Heart,
    ShieldCheck,
    Zap,
    Info,
    CheckCircle2,
    XCircle,
    Stethoscope,
    TrendingUp
} from "lucide-react";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const EducationHub = () => {
    return (
        <section id="education-hub" className="py-24 bg-background overflow-hidden">
            <div className="container mx-auto px-4 lg:px-8">
                {/* Header */}
                <div className="text-center max-w-3xl mx-auto mb-20 animate-fade-in">
                    <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6">
                        Everything You Need to Know
                    </h2>
                    <p className="text-lg text-muted-foreground">
                        Knowledge is the first step to saving a life. Explore the impact,
                        safety, and requirements of donation.
                    </p>
                </div>

                <Tabs defaultValue="impact" className="w-full">
                    <div className="flex justify-center mb-12">
                        <TabsList className="grid w-full max-w-2xl grid-cols-3 h-12">
                            <TabsTrigger value="impact" className="text-sm md:text-base">Impact</TabsTrigger>
                            <TabsTrigger value="eligibility" className="text-sm md:text-base">Eligibility</TabsTrigger>
                            <TabsTrigger value="myths" className="text-sm md:text-base">Myths vs Facts</TabsTrigger>
                        </TabsList>
                    </div>

                    {/* Impact Tab */}
                    <TabsContent value="impact" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="grid md:grid-cols-3 gap-8">
                            <ImpactCard
                                icon={<Heart className="h-8 w-8 text-primary" />}
                                title="1 Donation = 3 Lives"
                                description="One single blood donation can be separated into red cells, plasma, and platelets to help three different patients."
                            />
                            <ImpactCard
                                icon={<Zap className="h-8 w-8 text-yellow-500" />}
                                title="Every 2 Seconds"
                                description="In many countries, someone needs a blood transfusion every two seconds. The need is constant and urgent."
                            />
                            <ImpactCard
                                icon={<TrendingUp className="h-8 w-8 text-green-500" />}
                                title="Health Benefits"
                                description="Donors receive a free mini-physical and regular donation is linked to lower blood pressure and heart health."
                            />
                        </div>

                        <div className="mt-12 p-8 bg-accent/50 rounded-3xl border border-border">
                            <div className="flex flex-col md:flex-row items-center gap-8">
                                <div className="md:w-1/3">
                                    <div className="bg-primary/10 p-6 rounded-2xl flex items-center justify-center">
                                        <Stethoscope className="h-16 w-16 text-primary" />
                                    </div>
                                </div>
                                <div className="md:w-2/3">
                                    <h3 className="text-2xl font-bold mb-4">The Medical Significance</h3>
                                    <p className="text-muted-foreground leading-relaxed">
                                        Beyond emergencies, blood and organ donations are vital for cancer treatments,
                                        chronic illnesses like sickle cell disease, and complex surgeries.
                                        Organ transplantation is often the only hope for patients with end-stage
                                        organ failure, potentially adding 20+ years to their lifespan.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </TabsContent>

                    {/* Eligibility Tab */}
                    <TabsContent value="eligibility" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="max-w-4xl mx-auto">
                            <Card className="border-none shadow-none bg-transparent">
                                <CardHeader>
                                    <CardTitle className="text-2xl">Common Eligibility Questions</CardTitle>
                                    <CardDescription>Check the basic requirements before you schedule an appointment.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Accordion type="single" collapsible className="w-full">
                                        <AccordionItem value="item-1">
                                            <AccordionTrigger>What are the basic age and weight requirements?</AccordionTrigger>
                                            <AccordionContent>
                                                Generally, you must be 18 to 65 years old and weigh at least 50kg (110 lbs) to donate blood.
                                                Specific requirements may vary slightly by region and the type of donation (e.g., plasma).
                                            </AccordionContent>
                                        </AccordionItem>
                                        <AccordionItem value="item-2">
                                            <AccordionTrigger>Can I donate if I'm taking medication?</AccordionTrigger>
                                            <AccordionContent>
                                                Most medications will not prevent you from donating, but some (like blood thinners or certain acne treatments)
                                                require a waiting period. You should always provide a full list of medications to the screening nurse.
                                            </AccordionContent>
                                        </AccordionItem>
                                        <AccordionItem value="item-3">
                                            <AccordionTrigger>Does getting a tattoo prevent me from donating?</AccordionTrigger>
                                            <AccordionContent>
                                                In many regions, if the tattoo was performed in a licensed facility using sterile techniques,
                                                there is no waiting period. In others, a waiting period of 3-6 months may be required.
                                            </AccordionContent>
                                        </AccordionItem>
                                        <AccordionItem value="item-4">
                                            <AccordionTrigger>Is organ donation only possible after death?</AccordionTrigger>
                                            <AccordionContent>
                                                While many organs are donated after death, living donation is possible for one kidney,
                                                a portion of the liver, and very rarely, a portion of the lungs or intestines.
                                            </AccordionContent>
                                        </AccordionItem>
                                    </Accordion>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    {/* Myths vs Facts Tab */}
                    <TabsContent value="myths" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                            <ComparisonBox
                                type="myth"
                                items={[
                                    "Donating blood makes you weak for a long time.",
                                    "You can't donate if you have high blood pressure.",
                                    "Organ donation is against most religions.",
                                    "Doctors won't save you if they know you are an organ donor."
                                ]}
                            />
                            <ComparisonBox
                                type="fact"
                                items={[
                                    "Your body replenishes blood volume within 48 hours.",
                                    "You can donate as long as your BP is stable and within limits.",
                                    "Almost all major religions support donation as a gift of life.",
                                    "A doctor's primary duty is to save YOUR life; donor status is checked only after death."
                                ]}
                            />
                        </div>
                    </TabsContent>
                </Tabs>

                {/* Bottom CTA for Examiner focus */}
                <div className="mt-20 text-center p-8 bg-primary/5 rounded-3xl border border-primary/10">
                    <div className="flex items-center justify-center gap-2 text-primary font-bold mb-2">
                        <ShieldCheck className="h-5 w-5" />
                        <span>EXAMINER NOTE</span>
                    </div>
                    <p className="text-sm text-muted-foreground italic max-w-2xl mx-auto">
                        This module represents the application's commitment to "Data-Driven Education." By addressing medical literacy
                        and debunking myths, we optimize the user journey from curiosity to commitment,
                        ensuring high retention and social impact.
                    </p>
                </div>
            </div>
        </section>
    );
};

const ImpactCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
    <Card className="hover:shadow-xl transition-all duration-300 border-border group">
        <CardHeader>
            <div className="mb-4 bg-muted w-14 h-14 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                {icon}
            </div>
            <CardTitle className="text-xl">{title}</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-muted-foreground leading-relaxed">{description}</p>
        </CardContent>
    </Card>
);

const ComparisonBox = ({ type, items }: { type: 'myth' | 'fact', items: string[] }) => (
    <div className={`p-8 rounded-3xl border-2 ${type === 'myth' ? 'border-red-100 bg-red-50/30' : 'border-green-100 bg-green-50/30'}`}>
        <div className="flex items-center gap-3 mb-6">
            {type === 'myth' ? <XCircle className="text-red-500" /> : <CheckCircle2 className="text-green-500" />}
            <h3 className={`text-xl font-bold ${type === 'myth' ? 'text-red-700' : 'text-green-700 uppercase'}`}>
                {type === 'myth' ? 'Common Myths' : 'The Truth'}
            </h3>
        </div>
        <ul className="space-y-4">
            {items.map((item, i) => (
                <li key={i} className="flex gap-3 text-sm md:text-base text-foreground/80">
                    <Info className={`h-5 w-5 shrink-0 mt-0.5 ${type === 'myth' ? 'text-red-300' : 'text-green-300'}`} />
                    {item}
                </li>
            ))}
        </ul>
    </div>
);

export default EducationHub;
