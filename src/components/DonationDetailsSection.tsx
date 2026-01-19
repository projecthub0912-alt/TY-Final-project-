import { useState } from "react";
import { Droplets, TestTube, Heart, Clock, Calendar, Users, HelpCircle } from "lucide-react";
import bloodBagsImage from "@/assets/blood-bags.png";

type DonationType = "red-blood-cells" | "plasma" | "organ-donation";

interface DonationInfo {
  title: string;
  icon: React.ReactNode;
  whatIsIt: string;
  whoCanDonate: string;
  usedFor: string;
  shelfLife: string;
  donationTime: string;
  howOften: string;
}

const donationData: Record<DonationType, DonationInfo> = {
  "red-blood-cells": {
    title: "Red Blood Cells",
    icon: <Droplets className="h-6 w-6" />,
    whatIsIt:
      "Red blood cells carry oxygen from your lungs to every cell in your body. They are the most commonly transfused blood component and are essential for surgery, trauma, and treatment of blood disorders.",
    whoCanDonate:
      "Adults between 18-65 years of age, weighing at least 50 kg, in good health, with hemoglobin levels of at least 12.5 g/dL for women and 13.0 g/dL for men.",
    usedFor:
      "Surgeries, trauma patients, cancer treatment, blood disorders like anemia and sickle cell disease, and chronic illnesses requiring regular transfusions.",
    shelfLife: "42 days when refrigerated",
    donationTime: "Approximately 1 hour",
    howOften: "Every 56 days (8 weeks)",
  },
  plasma: {
    title: "Plasma",
    icon: <TestTube className="h-6 w-6" />,
    whatIsIt:
      "Plasma is the liquid portion of your blood that carries proteins, hormones, and nutrients throughout your body. It makes up about 55% of your blood content.",
    whoCanDonate:
      "Adults between 18-65 years of age, weighing at least 50 kg, in good health. AB blood type donors are universal plasma donors.",
    usedFor:
      "Treating burn victims, clotting disorders, immune deficiencies, and creating medications for hemophilia and other rare diseases.",
    shelfLife: "1 year when frozen",
    donationTime: "Approximately 1.5-2 hours",
    howOften: "Every 28 days (4 weeks)",
  },
  "organ-donation": {
    title: "Organ Donation",
    icon: <Heart className="h-6 w-6" />,
    whatIsIt:
      "Organ donation is the process of surgically removing an organ from one person (the donor) and transplanting it into another person (the recipient) who needs a healthy organ.",
    whoCanDonate:
      "Anyone regardless of age or medical history can sign up to be a potential donor. Medical professionals evaluate each case individually at the time of death.",
    usedFor:
      "Heart, lungs, liver, kidneys, pancreas, and intestines can be transplanted. Tissues like corneas, skin, heart valves, and bone can also be donated.",
    shelfLife: "Varies by organ (hours to days)",
    donationTime: "Registration takes minutes",
    howOften: "One-time registration; organs donated after death",
  },
};

const DonationDetailsSection = () => {
  const [activeType, setActiveType] = useState<DonationType>("red-blood-cells");
  const info = donationData[activeType];

  const sidebarItems: { id: DonationType; label: string }[] = [
    { id: "red-blood-cells", label: "Red Blood Cells" },
    { id: "plasma", label: "Plasma" },
    { id: "organ-donation", label: "Organ Donation" },
  ];

  const topNavItems = [
    { label: "Donate Blood", href: "/register" },
    { label: "Donate Time", href: "/register" },
    { label: "Donate Money", href: "/register" },
  ];

  return (
    <section id="services" className="py-20 lg:py-32 bg-background">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Top Navigation */}
        <div className="flex justify-center gap-8 mb-12 animate-fade-in">
          {topNavItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-muted-foreground hover:text-primary transition-colors text-sm font-medium"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Sidebar */}
          <div className="lg:col-span-3">
            <div className="bg-card rounded-2xl shadow-lg overflow-hidden sticky top-24 animate-fade-in-left">
              <div className="p-4 bg-primary text-primary-foreground">
                <h3 className="font-bold text-lg">Donation Types</h3>
              </div>
              <div className="divide-y divide-border">
                {sidebarItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveType(item.id)}
                    className={`w-full text-left donation-sidebar-item ${activeType === item.id
                      ? "donation-sidebar-active"
                      : "donation-sidebar-inactive"
                      }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Details Block */}
          <div className="lg:col-span-5 animate-fade-in">
            <div className="flex items-center gap-3 mb-8">
              <div className="bg-primary text-primary-foreground p-3 rounded-xl">
                {info.icon}
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground">
                {info.title}
              </h2>
            </div>

            <div className="space-y-6">
              <DetailBlock
                icon={<HelpCircle className="h-5 w-5" />}
                title="What is it?"
                content={info.whatIsIt}
              />
              <DetailBlock
                icon={<Users className="h-5 w-5" />}
                title="Who can donate?"
                content={info.whoCanDonate}
              />
              <DetailBlock
                icon={<Heart className="h-5 w-5" />}
                title="Used for?"
                content={info.usedFor}
              />

              <div className="grid sm:grid-cols-3 gap-4 pt-4">
                <StatCard
                  icon={<Clock className="h-5 w-5" />}
                  label="Shelf life"
                  value={info.shelfLife}
                />
                <StatCard
                  icon={<Clock className="h-5 w-5" />}
                  label="Donation time"
                  value={info.donationTime}
                />
                <StatCard
                  icon={<Calendar className="h-5 w-5" />}
                  label="How often?"
                  value={info.howOften}
                />
              </div>
            </div>
          </div>

          {/* Image Column */}
          <div className="lg:col-span-4 animate-fade-in-right">
            <div className="relative h-full min-h-[400px] lg:min-h-0">
              <div className="sticky top-24">
                <div className="bg-accent rounded-3xl p-6 lg:p-8">
                  <img
                    src={bloodBagsImage}
                    alt="Three bags of labeled blood for transfusion"
                    className="w-full rounded-2xl shadow-lg"
                  />
                  <div className="mt-6 text-center">
                    <p className="text-muted-foreground text-sm">
                      Each donation is carefully tested, processed, and stored to
                      ensure patient safety.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

interface DetailBlockProps {
  icon: React.ReactNode;
  title: string;
  content: string;
}

const DetailBlock = ({ icon, title, content }: DetailBlockProps) => (
  <div className="bg-card rounded-xl p-5 shadow-sm border border-border hover:shadow-md transition-shadow">
    <div className="flex items-center gap-2 mb-3">
      <div className="text-primary">{icon}</div>
      <h4 className="font-semibold text-foreground">{title}</h4>
    </div>
    <p className="text-muted-foreground leading-relaxed">{content}</p>
  </div>
);

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

const StatCard = ({ icon, label, value }: StatCardProps) => (
  <div className="bg-accent rounded-xl p-4 text-center">
    <div className="flex justify-center text-primary mb-2">{icon}</div>
    <div className="text-xs text-muted-foreground mb-1">{label}</div>
    <div className="text-sm font-semibold text-foreground">{value}</div>
  </div>
);

export default DonationDetailsSection;
