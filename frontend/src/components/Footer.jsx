import { Link } from "react-router";

function Footer() {
    return (
        <footer className="bg-[#F8F9FA] border-t border-gray-200 mt-auto">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                
                {/* Brand Name & Copyright */}
                <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
                    <Link
                        to="/"
                        className="font-extrabold text-lg tracking-tight text-[#111827]"
                    >
                        My Blog<span className="text-[#2563EB]">.</span>
                    </Link>
                    <span className="hidden sm:inline text-gray-300">|</span>
                    <p className="text-sm text-[#4B5563]">
                        &copy; {new Date().getFullYear()} My Blog. All rights reserved.
                    </p>
                </div>

                {/* Minimal Links */}
                <ul className="flex items-center gap-6 text-sm font-medium text-[#4B5563]">
                    <li>
                        <Link to="/privacy" className="hover:text-[#111827] transition-colors">
                            Privacy
                        </Link>
                    </li>
                    <li>
                        <Link to="/terms" className="hover:text-[#111827] transition-colors">
                            Terms
                        </Link>
                    </li>
                    <li>
                        <Link to="/contact" className="hover:text-[#111827] transition-colors">
                            Contact
                        </Link>
                    </li>
                </ul>

            </div>
        </footer>
    );
}

export { Footer };
