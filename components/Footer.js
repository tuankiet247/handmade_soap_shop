export default function Footer() {
  return (
    <footer className="bg-amber-800 text-white text-center py-8 mt-10">
      {/* Thông tin bản quyền */}
      <p className="text-lg font-semibold">© 2025 Nắng. All rights reserved.</p>
      <p className="text-sm mt-1 mb-4">
        Handcrafted in Vietnam with natural ingredients 🌿
      </p>

      {/* Thông tin liên hệ */}
      <div className="space-y-1 text-sm">
        <p>
          📍 <span className="font-medium">Địa chỉ:</span> FPT Universisty Quy Nhon AI Campus, Quy Nhon Dong Ward, Gia Lai Province
        </p>
        <p>
          📞 <span className="font-medium">Số điện thoại:</span> 0903 334 689
        </p>
        <p>
          ✉️ <span className="font-medium">Email:</span>{" "}
          <a
            href="mailto:nangteam@gmail.com"
            className="underline hover:text-amber-300"
          >
            nangteam@gmail.com
          </a>
        </p>
      </div>

      {/* Khoảng cách dưới */}
      <div className="mt-4 text-xs text-amber-200">
        Made with ❤️ by the Nắng Team
      </div>
    </footer>
  );
}
