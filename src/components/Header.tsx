import { Link } from "react-router-dom";

function Header() {
  return (
    <header className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        <Link to="/orders" className="flex items-center gap-3">
          <img
            src="/logo_brsm.png"
            alt="BRSM"
            className="h-10 w-auto"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
            }}
          />
          <span className="text-lg font-bold text-gray-800">
            Orders Dashboard
          </span>
        </Link>
        <nav className="ml-4">
          <Link
            to="/orders"
            className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
          >
            Замовлення
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Header;
