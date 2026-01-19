import { UserPlus, ClipboardCheck, Droplets, Coffee } from "lucide-react";

const steps = [
  {
    icon: <UserPlus className="h-8 w-8" />,
    title: "Registration",
    description: "Fill out a quick registration form with your basic details and medical history.",
    color: "bg-blue-500",
  },
  {
    icon: <ClipboardCheck className="h-8 w-8" />,
    title: "Screening",
    description: "A brief physical exam and blood test to ensure you're healthy and safe to donate.",
    color: "bg-green-500",
  },
  {
    icon: <Droplets className="h-8 w-8" />,
    title: "Donation",
    description: "The actual donation process takes about 10-15 minutes for whole blood.",
    color: "bg-red-500",
  },
  {
    icon: <Coffee className="h-8 w-8" />,
    title: "Refreshment",
    description: "Enjoy some snacks and drinks while you rest for 10-15 minutes before leaving.",
    color: "bg-orange-500",
  },
];

const ProcessSection = () => {
  return (
    <section id="process" className="py-20 bg-background">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            How It Works
          </h2>
          <p className="text-muted-foreground text-lg">
            Donating blood is a simple, four-step process that can save up to three lives.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div
              key={index}
              className="relative group bg-card p-8 rounded-2xl border border-border hover:border-primary/50 transition-all hover:shadow-xl animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="absolute -top-4 -left-4 w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-lg shadow-lg z-10 group-hover:scale-110 transition-transform">
                {index + 1}
              </div>
              
              <div className={`inline-flex p-4 rounded-xl text-white mb-6 ${step.color} group-hover:scale-110 transition-transform`}>
                {step.icon}
              </div>

              <h3 className="text-xl font-bold text-foreground mb-3">{step.title}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {step.description}
              </p>

              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-1/2 -right-4 w-8 h-px bg-border group-hover:bg-primary/30 transition-colors" />
              )}
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <p className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground px-4 py-2 bg-accent rounded-full">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            Total process takes less than an hour of your time.
          </p>
        </div>
      </div>
    </section>
  );
};

export default ProcessSection;
