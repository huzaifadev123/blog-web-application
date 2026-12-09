function Footer() {
    return (
        <footer className="bg-[#F8F9FA] border-t border-gray-200 mt-auto">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                
                {/* Brand Name & Copyright */}
                <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
                    <a 
                        href="/" 
                        className="font-extrabold text-lg tracking-tight text-[#111827]"
                    >
                        My Blog<span className="text-[#2563EB]">.</span>
                    </a>
                    <span className="hidden sm:inline text-gray-300">|</span>
                    <p className="text-sm text-[#4B5563]">
                        &copy; {new Date().getFullYear()} My Blog. All rights reserved.
                    </p>
                </div>

                {/* Minimal Links */}
                <ul className="flex items-center gap-6 text-sm font-medium text-[#4B5563]">
                    <li>
                        <a href="/privacy" className="hover:text-[#111827] transition-colors">
                            Privacy
                        </a>
                    </li>
                    <li>
                        <a href="/terms" className="hover:text-[#111827] transition-colors">
                            Terms
                        </a>
                    </li>
                    <li>
                        <a href="/contact" className="hover:text-[#111827] transition-colors">
                            Contact
                        </a>
                    </li>
                </ul>

            </div>
        </footer>
    );
}

export { Footer };