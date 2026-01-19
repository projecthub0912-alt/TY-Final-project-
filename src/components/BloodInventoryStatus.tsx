import { useEffect, useState } from "react";
import { onSnapshot, doc } from "firebase/firestore";
import { db } from "@/services/firebase";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Calendar, Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface BloodTypeCardProps {
  type: string;
  percentage: number;
  isCritical?: boolean;
}

const BloodTypeCard = ({ type, percentage, isCritical = false }: BloodTypeCardProps) => {
  const fullBars = Math.round(percentage / 10);
  const emptyBars = 10 - fullBars;

  return (
    <div className="relative bg-card rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-border group">
      {isCritical && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-critical text-card text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 animate-pulse-soft">
          <AlertTriangle className="h-3 w-3" />
          CRITICAL
        </div>
      )}

      <div className="text-center mb-4">
        <span className={`text-3xl font-bold ${isCritical ? 'text-critical' : 'text-foreground'}`}>
          {type}
        </span>
      </div>

      <div className="flex justify-center gap-1 mb-4">
        {/* Full bars (inventory) */}
        {Array.from({ length: fullBars }).map((_, i) => (
          <div
            key={`full-${i}`}
            className="w-2 h-8 rounded-full inventory-bar-full transition-all duration-300"
            style={{ animationDelay: `${i * 50}ms` }}
          />
        ))}
        {/* Empty bars (remaining capacity) */}
        {Array.from({ length: emptyBars }).map((_, i) => (
          <div
            key={`empty-${i}`}
            className="w-2 h-8 rounded-full inventory-bar-empty opacity-60"
          />
        ))}
      </div>

      <div className="text-center">
        <span className={`text-lg font-semibold ${isCritical ? 'text-critical' : 'text-foreground'}`}>
          {percentage}%
        </span>
        <span className="text-muted-foreground text-sm ml-1">available</span>
      </div>
    </div>
  );
};

const BloodInventoryStatus = () => {
  const navigate = useNavigate();
  const [inventory, setInventory] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [usingDemoData, setUsingDemoData] = useState(false);

  // Default buffer to show while loading or if data is missing
  const defaultInventory: Record<string, number> = {
    "O+": 65, "O-": 15, "A+": 78, "A-": 42,
    "B+": 55, "B-": 38, "AB+": 82, "AB-": 28
  };

  useEffect(() => {
    // Listen to real-time updates from Firestore
    // We'll store inventory in collection 'inventory', doc 'global'
    // Structure: { "O+": 50, "A-": 20, ... }
    const unsubscribe = onSnapshot(doc(db, "inventory", "global"), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setInventory(data as Record<string, number>);
        setUsingDemoData(false);
      } else {
        setInventory(defaultInventory);
        setUsingDemoData(true);
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching blood inventory:", error);
      setInventory(defaultInventory);
      setUsingDemoData(true);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const bloodTypes = [
    "O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"
  ];

  return (
    <section id="services" className="py-20 lg:py-32 bg-secondary">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 animate-fade-in">
          <div className="inline-flex items-center gap-2 bg-accent rounded-full px-4 py-2 text-sm text-accent-foreground mb-6">
            <Heart className="h-4 w-4 fill-current" />
            <span>Blood Inventory Status</span>
          </div>

          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6">
            Current Blood Supply Levels
          </h2>

          <p className="text-lg text-muted-foreground">
            Our blood banks are constantly in need of donations. Check the current
            inventory levels and help us maintain a stable supply for those in need.
          </p>

          {usingDemoData && (
            <div className="mt-4 inline-block bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded border border-yellow-200">
              Displaying Demo Data (Database Empty)
            </div>
          )}
        </div>

        {/* Blood Type Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 lg:gap-6 mb-16">
          {bloodTypes.map((type, index) => {
            const percentage = inventory[type] ?? 0;
            const isCritical = percentage < 20;

            return (
              <div
                key={type}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <BloodTypeCard
                  type={type}
                  percentage={percentage}
                  isCritical={isCritical}
                />
              </div>
            );
          })}
        </div>

        {/* Call to Action */}
        <div className="bg-card rounded-3xl p-8 lg:p-12 shadow-xl max-w-4xl mx-auto text-center animate-fade-in">
          <div className="flex justify-center mb-6">
            <div className="bg-accent rounded-full p-4">
              <Heart className="h-8 w-8 text-primary fill-primary animate-heartbeat" />
            </div>
          </div>

          <h3 className="text-2xl lg:text-3xl font-bold text-foreground mb-4">
            Every donation makes a difference
          </h3>

          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            Just one pint of blood can save up to three lives. Your donation could be
            the difference between life and death for someone in need.{" "}
            <span
              className="text-primary font-semibold hover:underline cursor-pointer"
              onClick={() => navigate('/login')}
            >
              Book an appointment today!
            </span>
          </p>

          <Button size="xl" className="group" onClick={() => navigate('/login')}>
            <Calendar className="h-5 w-5 mr-2" />
            Schedule Appointment
          </Button>
        </div>
      </div>
    </section>
  );
};

export default BloodInventoryStatus;
