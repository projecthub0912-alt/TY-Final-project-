import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import EducationHub from "@/components/EducationHub";
import BloodInventoryStatus from "@/components/BloodInventoryStatus";
import DonationDetailsSection from "@/components/DonationDetailsSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        <EducationHub />
        <BloodInventoryStatus />
        <DonationDetailsSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
