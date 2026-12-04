// ============================================================
// ShopWise AI — Footer Component
// ============================================================
import { ShoppingBag, Github, Twitter, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-surface-900 text-surface-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">ShopWise AI</span>
            </div>
            <p className="text-surface-400 text-sm leading-relaxed max-w-sm">
              Your AI-powered shopping decision assistant. Compare products intelligently
              based on your needs, budget, and preferences. Stop searching, start choosing.
            </p>
            <div className="flex items-center gap-3 mt-4">
              <a href="#" className="p-2 rounded-lg bg-surface-800 hover:bg-surface-700 transition-colors">
                <Github className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-surface-800 hover:bg-surface-700 transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-surface-800 hover:bg-surface-700 transition-colors">
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Product</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-white transition-colors">AI Assistant</Link></li>
              <li><Link to="/browse" className="hover:text-white transition-colors">Browse Products</Link></li>
              <li><Link to="/compare" className="hover:text-white transition-colors">Compare</Link></li>
              <li><Link to="/saved" className="hover:text-white transition-colors">Saved Items</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Categories</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/browse?cat=laptops" className="hover:text-white transition-colors">Laptops</Link></li>
              <li><Link to="/browse?cat=smartphones" className="hover:text-white transition-colors">Smartphones</Link></li>
              <li><Link to="/browse?cat=headphones" className="hover:text-white transition-colors">Headphones</Link></li>
              <li><Link to="/browse?cat=smartwatches" className="hover:text-white transition-colors">Smartwatches</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-surface-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-surface-500 text-sm">
            © 2026 ShopWise AI. Built for Hackathon Demo.
          </p>
          <p className="text-surface-500 text-xs">
            Powered by AI • Made with ❤️
          </p>
        </div>
      </div>
    </footer>
  );
}
