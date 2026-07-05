import { Link } from "wouter";
import { Facebook, Twitter, Instagram, Linkedin, Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-primary text-gray-300 py-16 border-t border-primary/20">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="space-y-6">
            <Link href="/" className="inline-block" data-testid="link-footer-logo">
              <span className="font-serif text-3xl font-bold tracking-tight text-white">
                Nestora<span className="text-accent">.</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed max-w-xs">
              Bangladesh's premier luxury real estate marketplace. Discover exclusive properties, new projects, and trusted professionals.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="text-gray-400 hover:text-accent transition-colors"><Facebook className="w-5 h-5" /></a>
              <a href="#" className="text-gray-400 hover:text-accent transition-colors"><Twitter className="w-5 h-5" /></a>
              <a href="#" className="text-gray-400 hover:text-accent transition-colors"><Instagram className="w-5 h-5" /></a>
              <a href="#" className="text-gray-400 hover:text-accent transition-colors"><Linkedin className="w-5 h-5" /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-6">Properties</h4>
            <ul className="space-y-4 text-sm">
              <li><Link href="/buy" className="hover:text-accent transition-colors">Buy Property</Link></li>
              <li><Link href="/rent" className="hover:text-accent transition-colors">Rent Property</Link></li>
              <li><Link href="/new-projects" className="hover:text-accent transition-colors">New Projects</Link></li>
              <li><Link href="/companies" className="hover:text-accent transition-colors">Real Estate Companies</Link></li>
              <li><Link href="/agents" className="hover:text-accent transition-colors">Find an Agent</Link></li>
            </ul>
          </div>

          {/* Locations */}
          <div>
            <h4 className="text-white font-semibold mb-6">Top Locations</h4>
            <ul className="space-y-4 text-sm">
              <li><Link href="/locations/1" className="hover:text-accent transition-colors">Gulshan, Dhaka</Link></li>
              <li><Link href="/locations/2" className="hover:text-accent transition-colors">Banani, Dhaka</Link></li>
              <li><Link href="/locations/3" className="hover:text-accent transition-colors">Baridhara, Dhaka</Link></li>
              <li><Link href="/locations/4" className="hover:text-accent transition-colors">Dhanmondi, Dhaka</Link></li>
              <li><Link href="/locations/5" className="hover:text-accent transition-colors">Bashundhara R/A</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-6">Contact Us</h4>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-accent shrink-0" />
                <span>Navana Tower, Level 10<br />Gulshan 1, Dhaka 1212<br />Bangladesh</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-accent shrink-0" />
                <span>+880 96 1234 5678</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-accent shrink-0" />
                <span>support@nestora.com.bd</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>&copy; {new Date().getFullYear()} Nestora Real Estate. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
