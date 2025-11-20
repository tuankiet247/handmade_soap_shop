"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { useUser } from "@/lib/useUser";
import { Menu, X, ChevronDown } from "lucide-react";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const { user, setUser } = useUser();

  // Hiệu ứng cuộn để thu nhỏ navbar
  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      if (currentY > 80 && !scrolled) setScrolled(true);
      else if (currentY < 60 && scrolled) setScrolled(false);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [scrolled]);

  // Ẩn dropdown khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav
      className={`bg-white shadow-md sticky top-0 z-50 transition-all duration-300`}
      style={{ height: "90px" }}
    >
      <div className="flex justify-between items-center px-6 h-full">
        {/* Logo + Text */}
        <Link href="/" className="flex items-center gap-2">
          <div
            className={`transition-transform duration-300 ${
              scrolled ? "scale-90" : "scale-100"
            }`}
          >
            <Image
              src="/logo.png"
              alt="Logo"
              width={150}
              height={100}
              className="object-contain"
            />
          </div>
          <span
            className={`font-bold text-amber-700 transition-all duration-300 ${
              scrolled ? "text-3xl" : "text-5xl"
            }`}
          >
            Nắng
          </span>
        </Link>

        {/* Menu desktop */}
        <div className="hidden md:flex items-center space-x-6 font-medium relative">
          <Link href="/" className="hover:text-amber-600">Trang chủ</Link>
          <Link href="/products" className="hover:text-amber-600">Sản Phẩm</Link>
          <Link href="#contact" className="hover:text-amber-600">Liên Hệ</Link>
          <Link href="/cart" className="hover:text-amber-600">Giỏ Hàng</Link>

          {/* Profile dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdown(!dropdown)}
              className="flex items-center hover:text-amber-600 focus:outline-none"
            >
              {/* Avatar nhỏ */}
              <div className="w-8 h-8 rounded-full overflow-hidden border border-amber-300 mr-2 bg-amber-100 flex items-center justify-center text-amber-700">
                {(user?.name || "U").charAt(0)}
              </div>
              <span>{user ? user.name : "Tài Khoản"}</span>
              <ChevronDown
                className={`ml-1 transition-transform ${
                  dropdown ? "rotate-180" : "rotate-0"
                }`}
                size={18}
              />
            </button>

            {/* Dropdown box */}
            {dropdown && (
              <div className="absolute right-0 mt-3 w-60 bg-white border border-amber-100 rounded-xl shadow-lg py-3 text-sm animate-fadeIn">
                {user && (
                  <div className="flex items-center px-4 pb-3 border-b border-amber-100">
                    <div className="w-10 h-10 rounded-full overflow-hidden border border-amber-300 mr-3 bg-amber-100 flex items-center justify-center text-amber-700">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-amber-800">{user.name}</p>
                      <p className="text-xs text-amber-600">{user.email}</p>
                    </div>
                  </div>
                )}
                {!user && (
                  <>
                    <Link href="/login" className="block px-4 py-2 hover:bg-amber-50 text-gray-700">Login</Link>
                    <Link href="/register" className="block px-4 py-2 hover:bg-amber-50 text-gray-700">Register</Link>
                  </>
                )}
                {user && (
                  <>
                    <Link href="/account/orders" className="block px-4 py-2 hover:bg-amber-50 text-gray-700">My Orders</Link>
                    <Link href="/account/rewards" className="block px-4 py-2 hover:bg-amber-50 text-gray-700">Rewards</Link>
                    <Link href="/account/security" className="block px-4 py-2 hover:bg-amber-50 text-gray-700">Change Password</Link>
                  </>
                )}
                {user && (
                  <button
                    onClick={async () => {
                      await fetch("/api/auth/logout", { method: "POST" });
                      setUser(null);
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-amber-50 text-gray-700"
                  >
                    Logout
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Nút menu mobile */}
        <button
          className="md:hidden text-amber-700"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Menu mobile */}
      {open && (
        <div className="md:hidden bg-white px-6 pb-4 space-y-2">
          <Link href="/" className="block hover:text-amber-600">Trang Chủ</Link>
          <Link href="/products" className="block hover:text-amber-600">Sản Phẩm</Link>
          <Link href="#contact" className="block hover:text-amber-600">Liên Hệ</Link>
          <Link href="/cart" className="block hover:text-amber-600">Giỏ Hàng</Link>

          {user ? (
            <div className="border-t border-amber-100 pt-3">
              <div className="flex items-center mb-2">
                <div className="w-8 h-8 rounded-full overflow-hidden border border-amber-300 mr-2 bg-amber-100 flex items-center justify-center text-amber-700">
                  {user.name.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-amber-700">{user.name}</p>
                  <p className="text-xs text-amber-500">{user.email}</p>
                </div>
              </div>
              <button
                onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); setUser(null); }}
                className="block w-full text-left hover:text-amber-600"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="border-t border-amber-100 pt-3 space-y-2">
              <Link href="/login" className="block hover:text-amber-600">Đăng Nhập</Link>
              <Link href="/register" className="block hover:text-amber-600">Đăng Ký</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
