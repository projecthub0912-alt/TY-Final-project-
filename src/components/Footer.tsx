import { Heart, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Youtube } from "lucide-react";

const Footer = () => {
  const footerLinks = {
    "Quick Links": [
      { label: "Home", href: "/" },
      { label: "About Us", href: "/#education-hub" },
      { label: "Services", href: "/#services" },
      { label: "Contact", href: "/#contact" },
    ],
    "Donate": [
      { label: "Blood Donation", href: "/register" },
      { label: "Plasma Donation", href: "/register" },
      { label: "Organ Donation", href: "/register" },
      { label: "Volunteer", href: "/register" },
    ],
    "Resources": [
      { label: "Eligibility", href: "/#education-hub" },
      { label: "FAQs", href: "/#education-hub" },
      { label: "Blood Types", href: "/#services" },
      { label: "Find a Drive", href: "/#contact" },
    ],
  };

  const socialLinks = [
    { icon: Facebook, href: "#", label: "Facebook" },
    { icon: Twitter, href: "#", label: "Twitter" },
    { icon: Instagram, href: "#", label: "Instagram" },
    { icon: Youtube, href: "#", label: "Youtube" },
  ];

  return (
    <footer id="contact" className="bg-foreground text-card py-16 lg:py-20">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8 mb-12">
          {/* Brand Column */}
          <div className="lg:col-span-2">
            <a href="#" className="flex items-center gap-2 mb-6">
              <Heart className="h-8 w-8 text-primary fill-primary" />
              <span className="text-2xl font-bold">
                Donate<span className="text-primary">Life</span>
              </span>
            </a>
            <p className="text-card/70 mb-6 max-w-sm">
              Saving lives through blood and organ donation. Join our community of
              heroes and make a difference today.
            </p>

            {/* Contact Info */}
            <div className="space-y-3">
              <a href="tel:1-800-DONATE" className="flex items-center gap-3 text-card/70 hover:text-primary transition-colors">
                <Phone className="h-5 w-5" />
                <span>1-800-DONATE</span>
              </a>
              <a href="mailto:info@donatelife.org" className="flex items-center gap-3 text-card/70 hover:text-primary transition-colors">
                <Mail className="h-5 w-5" />
                <span>info@donatelife.org</span>
              </a>
              <div className="flex items-center gap-3 text-card/70">
                <MapPin className="h-5 w-5" />
                <span>123 Health Street, Medical City</span>
              </div>
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="font-bold text-lg mb-4">{title}</h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-card/70 hover:text-primary transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-card/20 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-card/60 text-sm">
            © {new Date().getFullYear()} DonateLife. All rights reserved.
          </p>

          {/* Social Links */}
          <div className="flex items-center gap-4">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                aria-label={social.label}
                className="bg-card/10 hover:bg-primary text-card p-2.5 rounded-full transition-all duration-300 hover:-translate-y-1"
              >
                <social.icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
